// P3 · Hoy (design/03-pantallas.md): cabecera con racha, tarjeta de progreso y
// cuadrícula de tiles. Estados: cargando, vacío, con hábitos y error.
import React from 'react';
import {
  Alert,
  AppState,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import Animated, {
  LinearTransition,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { useTranslation } from 'react-i18next';
import { CloudOff, Pencil, SkipForward, Trash2, Undo2 } from 'lucide-react-native';
import { useHabitStore, Habit } from '../store/useHabitStore';
import { useCheckIn } from '../hooks/useCheckIn';
import { useThemeColors } from '../theme/useTheme';
import { icon, layout, radius } from '../theme/tokens';
import { textStyle, type } from '../theme/typography';
import { summarizeStreak } from '../utils/streakCalculator';
import { calculateWeeklyStreak } from '../utils/frequency';
import { isCompletedToday, isWeeklyHabit } from '../utils/completion';
import { localDateStr } from '../utils/date';
import { formatTime } from '../utils/time';
import { habitService } from '../services/habitService';
import type { HomeScreenProps } from '../navigation/types';
import { ScreenHeader } from '../components/ScreenHeader';
import { StreakPill } from '../components/StreakPill';
import { ProgressCard } from '../components/ProgressCard';
import { HabitTile } from '../components/HabitTile';
import { ActionSheet, type SheetAction } from '../components/ActionSheet';
import { Button } from '../components/Button';
import { Chip } from '../components/Chip';
import { MilestoneCelebration } from '../components/MilestoneCelebration';

// Recordatorio a mostrar en el tile: el próximo de hoy después de ahora; si ya
// pasaron todos, el más temprano.
const tileReminder = (h: Habit, nowMin: number): string | null => {
  if (h.reminders.length === 0) return null;
  const sorted = [...h.reminders].sort((a, b) => a.hour * 60 + a.minute - (b.hour * 60 + b.minute));
  const next = sorted.find((r) => r.hour * 60 + r.minute > nowMin) ?? sorted[0];
  return formatTime(next.hour, next.minute);
};

const nowMinutes = () => {
  const d = new Date();
  return d.getHours() * 60 + d.getMinutes();
};

// Retraso antes de recolocar los tiles tras un cambio de estado (P3).
const REORDER_DELAY = 800;

export default function HomeScreen({ navigation }: HomeScreenProps) {
  const colors = useThemeColors();
  const { t, i18n } = useTranslation();
  const reduceMotion = useReducedMotion();
  const { width, fontScale } = useWindowDimensions();
  const largeText = fontScale >= 1.3;
  const tileWidth = largeText ? undefined : Math.floor((width - layout.screenX * 2 - layout.gridGap) / 2);

  const { habits, hasLoaded, loadError, fetchHabits, removeHabit } = useHabitStore();

  // ── Rachas en batch (1 query): en días (diarios) o semanas (semanales) ──
  const [streaks, setStreaks] = React.useState<Map<number, number>>(new Map());
  const fetchAllStreaks = React.useCallback(async () => {
    if (habits.length === 0) {
      setStreaks(new Map());
      return;
    }
    try {
      const allMarks = await habitService.getAllCheckInsByHabit();
      const map = new Map<number, number>();
      for (const habit of habits) {
        const marks = allMarks.get(habit.id) ?? [];
        const streak = isWeeklyHabit(habit)
          ? calculateWeeklyStreak(
              marks.filter((m) => m.status === 'done').map((m) => m.date),
              habit.weeklyTarget as number,
            )
          : summarizeStreak(marks).current;
        map.set(habit.id, streak);
      }
      setStreaks(map);
    } catch (error) {
      console.error('Error loading streaks:', error);
    }
  }, [habits]);

  React.useEffect(() => {
    fetchHabits();
  }, [fetchHabits]);

  // Re-ejecuta cuando habits cambia (incluye después de un check-in)
  React.useEffect(() => {
    fetchAllStreaks();
  }, [fetchAllStreaks]);

  // Al volver a la app en otro día, todayStatus/rachas de memoria quedan obsoletos
  const [today, setToday] = React.useState(localDateStr);
  React.useEffect(() => {
    const sub = AppState.addEventListener('change', (state) => {
      if (state !== 'active') return;
      const now = localDateStr();
      if (now !== today) {
        setToday(now);
        fetchHabits();
      }
    });
    return () => sub.remove();
  }, [today, fetchHabits]);

  // ── Cabecera: "SÁBADO · 21 NOV" (a11y: fecha completa sin abreviar) ──
  const header = React.useMemo(() => {
    const now = new Date();
    const lang = i18n.language;
    const weekday = new Intl.DateTimeFormat(lang, { weekday: 'long' }).format(now);
    const dayMonth = new Intl.DateTimeFormat(lang, { day: 'numeric', month: 'short' }).format(now);
    const full = new Intl.DateTimeFormat(lang, { weekday: 'long', day: 'numeric', month: 'long' }).format(now);
    return { overline: `${weekday} · ${dayMonth}`, a11y: full };
    // `today` fuerza el recálculo al cambiar de día.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [i18n.language, today]);

  // ── Racha de la píldora: la mayor racha actual entre hábitos DIARIOS ──
  const pillStreak = React.useMemo(() => {
    let max = 0;
    for (const h of habits) {
      if (isWeeklyHabit(h)) continue;
      max = Math.max(max, streaks.get(h.id) ?? 0);
    }
    return max;
  }, [habits, streaks]);

  // ── Progreso de hoy (C3): completados / total ──
  const completedCount = habits.filter(isCompletedToday).length;
  const nowMin = nowMinutes();
  const nextReminder = React.useMemo(() => {
    let best: number | null = null;
    for (const h of habits) {
      if (h.todayStatus !== 'pending' || isCompletedToday(h)) continue;
      for (const r of h.reminders) {
        const m = r.hour * 60 + r.minute;
        if (m > nowMin && (best == null || m < best)) best = m;
      }
    }
    return best == null ? null : formatTime(Math.floor(best / 60), best % 60);
  }, [habits, nowMin]);

  // ── Orden: pendientes, saltados y completados. Estable dentro de cada grupo.
  // Completado se mira antes que saltado: un semanal cumplido va al final.
  const sortedIds = React.useMemo(() => {
    const rank = (h: Habit) => (isCompletedToday(h) ? 2 : h.todayStatus === 'skipped' ? 1 : 0);
    return [...habits].sort((a, b) => rank(a) - rank(b)).map((h) => h.id);
  }, [habits]);

  // El tile cambia en su sitio y se recoloca 800 ms después. Altas y bajas se
  // aplican al momento.
  const [displayIds, setDisplayIds] = React.useState<number[]>(sortedIds);
  React.useEffect(() => {
    const sameMembers =
      displayIds.length === sortedIds.length && sortedIds.every((id) => displayIds.includes(id));
    if (!sameMembers) {
      setDisplayIds(sortedIds);
      return;
    }
    if (sortedIds.every((id, i) => displayIds[i] === id)) return;
    const timer = setTimeout(() => setDisplayIds(sortedIds), REORDER_DELAY);
    return () => clearTimeout(timer);
    // displayIds se lee solo para comparar.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sortedIds]);

  const habitsById = React.useMemo(() => new Map(habits.map((h) => [h.id, h])), [habits]);
  const orderedHabits = displayIds.map((id) => habitsById.get(id)).filter((h): h is Habit => !!h);

  // ── Cambios de estado y celebración (compartidos con Detalle) ──
  const { changeStatus, celebration, closeCelebration } = useCheckIn();
  const toggleDone = (h: Habit) => changeStatus(h.id, (s) => (s === 'done' ? 'pending' : 'done'));
  const toggleSkip = (h: Habit) => changeStatus(h.id, (s) => (s === 'skipped' ? 'pending' : 'skipped'));

  // ── Hoja de acciones (pulsación larga) ──
  const [sheetHabitId, setSheetHabitId] = React.useState<number | null>(null);
  const sheetHabit = sheetHabitId != null ? habitsById.get(sheetHabitId) : undefined;
  const closeSheet = () => setSheetHabitId(null);

  const openSheet = (h: Habit) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setSheetHabitId(h.id);
  };

  const confirmDelete = (h: Habit) => {
    Alert.alert(t('home.deleteConfirm.title'), t('home.deleteConfirm.message', { name: h.name }), [
      { text: t('common.cancel'), style: 'cancel' },
      { text: `${t('common.delete')} "${h.name}"`, style: 'destructive', onPress: () => removeHabit(h.id) },
    ]);
  };

  const sheetActions: SheetAction[] = sheetHabit
    ? [
        sheetHabit.todayStatus === 'skipped'
          ? {
              key: 'unskip',
              label: t('actions.unskip'),
              Icon: Undo2,
              onPress: () => {
                closeSheet();
                toggleSkip(sheetHabit);
              },
            }
          : {
              key: 'skip',
              label: t('actions.skip'),
              Icon: SkipForward,
              onPress: () => {
                closeSheet();
                toggleSkip(sheetHabit);
              },
            },
        {
          key: 'edit',
          label: t('actions.edit'),
          Icon: Pencil,
          onPress: () => {
            closeSheet();
            navigation.navigate('CreateHabit', { habitId: sheetHabit.id });
          },
        },
        {
          key: 'delete',
          label: t('actions.delete'),
          Icon: Trash2,
          destructive: true,
          onPress: () => {
            closeSheet();
            confirmDelete(sheetHabit);
          },
        },
      ]
    : [];

  // ── Render ──
  const showSkeleton = !hasLoaded && !loadError;
  const showError = !hasLoaded && loadError;
  const showEmpty = hasLoaded && habits.length === 0;

  return (
    <View style={[styles.container, { backgroundColor: colors.bg }]}>
      <ScrollView contentContainerStyle={{ paddingBottom: layout.contentBottomPad }}>
        <ScreenHeader
          overline={header.overline}
          overlineA11y={header.a11y}
          title={t('home.title')}
          right={showEmpty ? undefined : <StreakPill streak={pillStreak} />}
        />

        {showSkeleton && <TodaySkeleton tileWidth={tileWidth} reduceMotion={reduceMotion} />}

        {showError && (
          <View style={[styles.errorCard, { backgroundColor: colors.surface, borderColor: colors.hairline }]}>
            <CloudOff size={icon.size.l} color={colors.textSecondary} strokeWidth={icon.strokeWidth} />
            <Text style={[textStyle('title'), styles.errorTitle, { color: colors.textPrimary }]}>
              {t('home.error.title')}
            </Text>
            <Text style={[textStyle('bodySmall'), styles.errorBody, { color: colors.textSecondary }]}>
              {t('home.error.body')}
            </Text>
            <Button variant="secondary" label={t('home.error.retry')} onPress={fetchHabits} style={styles.errorBtn} />
          </View>
        )}

        {showEmpty && (
          <View style={styles.empty}>
            <Text style={[textStyle('overline'), { color: colors.textSecondary }]}>
              {t('home.empty.overline').toUpperCase()}
            </Text>
            <Text
              style={[textStyle('displayL'), styles.emptyTitle, { color: colors.textPrimary }]}
              maxFontSizeMultiplier={type.displayL.maxScale}
            >
              {t('home.empty.title')}
            </Text>
            <Text style={[textStyle('body'), styles.emptySubtitle, { color: colors.textSecondary }]}>
              {t('home.empty.subtitle')}
            </Text>
            <Text style={[textStyle('caption'), styles.ideasLabel, { color: colors.textSecondary }]}>
              {t('home.empty.ideas')}
            </Text>
            <View style={styles.chips}>
              {(['idea1', 'idea2', 'idea3'] as const).map((k) => (
                <Chip
                  key={k}
                  label={t(`home.empty.${k}`)}
                  onPress={() => navigation.navigate('CreateHabit', { presetName: t(`home.empty.${k}`) })}
                />
              ))}
            </View>
            <Button
              label={t('home.empty.cta')}
              onPress={() => navigation.navigate('CreateHabit')}
              style={styles.emptyCta}
            />
          </View>
        )}

        {hasLoaded && habits.length > 0 && (
          <>
            <View style={styles.progressWrap}>
              <ProgressCard done={completedCount} total={habits.length} nextReminder={nextReminder} />
            </View>
            <View style={[styles.grid, largeText && styles.gridSingle]}>
              {orderedHabits.map((h) => {
                const weekly = isWeeklyHabit(h)
                  ? { done: h.weekDone, target: h.weeklyTarget as number }
                  : undefined;
                return (
                  <Animated.View
                    key={h.id}
                    layout={reduceMotion ? undefined : LinearTransition.duration(220)}
                    style={largeText ? styles.fullWidth : undefined}
                  >
                    <HabitTile
                      width={tileWidth}
                      horizontal={largeText}
                      data={{
                        name: h.name,
                        color: h.color,
                        status: h.todayStatus,
                        streak: streaks.get(h.id) ?? 0,
                        weekly,
                        reminderTime: tileReminder(h, nowMin),
                      }}
                      onToggleDone={() => toggleDone(h)}
                      onOpen={() => navigation.navigate('HabitDetail', { habitId: h.id })}
                      onLongPress={() => openSheet(h)}
                    />
                  </Animated.View>
                );
              })}
            </View>
          </>
        )}
      </ScrollView>

      <ActionSheet
        visible={!!sheetHabit}
        title={sheetHabit?.name ?? ''}
        actions={sheetActions}
        onClose={closeSheet}
      />

      {celebration && (
        <MilestoneCelebration
          visible={!!celebration}
          habitName={celebration.name}
          streak={celebration.streak}
          color={celebration.color}
          onClose={closeCelebration}
        />
      )}
    </View>
  );
}

// Esqueleto de la primera lectura: tarjeta de 144 y 4 tiles con pulso 1 ↔ 0,6.
function TodaySkeleton({ tileWidth, reduceMotion }: { tileWidth?: number; reduceMotion: boolean }) {
  const colors = useThemeColors();
  const opacity = useSharedValue(1);
  React.useEffect(() => {
    if (reduceMotion) return;
    opacity.value = withRepeat(withTiming(0.6, { duration: 900 }), -1, true);
  }, [reduceMotion, opacity]);
  const pulse = useAnimatedStyle(() => ({ opacity: opacity.value }));
  const block = { backgroundColor: colors.surface, borderColor: colors.hairline, borderWidth: 1 };

  return (
    <Animated.View style={pulse} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <View style={styles.progressWrap}>
        <View style={[block, styles.skeletonCard]} />
      </View>
      <View style={[styles.grid, tileWidth == null && styles.gridSingle]}>
        {[0, 1, 2, 3].map((i) => (
          <View
            key={i}
            style={[block, styles.skeletonTile, tileWidth != null ? { width: tileWidth } : styles.fullWidth]}
          />
        ))}
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  progressWrap: { paddingHorizontal: layout.screenX, marginTop: 22 },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: layout.gridGap,
    paddingHorizontal: layout.screenX,
    marginTop: layout.sectionGap,
  },
  gridSingle: { flexDirection: 'column', flexWrap: 'nowrap' },
  fullWidth: { alignSelf: 'stretch' },
  skeletonCard: { height: 144, borderRadius: radius.xxl },
  skeletonTile: { minHeight: 140, borderRadius: radius.xl },
  errorCard: {
    marginHorizontal: layout.screenX,
    marginTop: 22,
    padding: 20,
    borderRadius: radius.xxl,
    borderWidth: 1,
  },
  errorTitle: { marginTop: 12 },
  errorBody: { marginTop: 6 },
  errorBtn: { marginTop: 16, alignSelf: 'flex-start' },
  empty: { paddingHorizontal: layout.screenX, marginTop: 40 },
  emptyTitle: { marginTop: 8 },
  emptySubtitle: { marginTop: 10 },
  ideasLabel: { marginTop: 24 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 8 },
  emptyCta: { marginTop: 24, alignSelf: 'stretch' },
});
