import React from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  Pressable,
  Alert,
  ListRenderItem,
  AppState,
} from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSequence,
  withTiming,
  withSpring,
  SharedValue,
} from 'react-native-reanimated';
import ReanimatedSwipeable, {
  SwipeableMethods,
} from 'react-native-gesture-handler/ReanimatedSwipeable';
import * as Haptics from 'expo-haptics';
import { useTranslation } from 'react-i18next';
import { useHabitStore, Habit, CheckStatus } from '../store/useHabitStore';
import { ThemeColors } from '../theme/colors';
import { useThemeColors, useIsDark } from '../theme/useTheme';
import { Plus, Flame, Check, Bell, Link2, Target, Trash2, X, CalendarDays } from 'lucide-react-native';
import { calculateStreak } from '../utils/streakCalculator';
import { calculateWeeklyStreak, doneThisWeek } from '../utils/frequency';
import { habitService } from '../services/habitService';
import { HomeScreenProps } from '../navigation/types';
import { radius, shadow, glow } from '../theme/tokens';
import { resolveHabitColor, mixHex } from '../theme/habitColors';
import { MilestoneCelebration } from '../components/MilestoneCelebration';
import { isMilestone } from '../utils/milestones';
import { localDateStr } from '../utils/date';

const SWIPE_ACTION_WIDTH = 96;

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
const greetingKeyForHour = (h: number) => {
  if (h < 12) return 'home.greeting.morning';
  if (h < 19) return 'home.greeting.afternoon';
  return 'home.greeting.evening';
};

type HabitCardProps = {
  item: Habit;
  streak: number;
  weekDone: number;
  setTodayStatus: (id: number, status: CheckStatus) => Promise<void>;
  removeHabit: (id: number) => Promise<void>;
  onMilestone: (data: { id: number; name: string; streak: number; color: string }) => void;
  navigation: HomeScreenProps['navigation'];
};

const HabitCard = ({ item, streak, weekDone, setTodayStatus, removeHabit, onMilestone, navigation }: HabitCardProps) => {
  const colors = useThemeColors();
  const styles = React.useMemo(() => makeStyles(colors), [colors]);
  const { t } = useTranslation();

  const scale = useSharedValue(1);
  const animatedCheckStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const isDark = useIsDark();
  const habitColor = resolveHabitColor(item.color);
  // Tiñe la card con el color del hábito mezclándolo con la superficie,
  // así el texto conserva contraste en claro y oscuro.
  const cardBg = mixHex(colors.surface, habitColor, isDark ? 0.22 : 0.14);
  const cardBorder = mixHex(colors.border, habitColor, isDark ? 0.55 : 0.6);
  const todayStatus = item.todayStatus;
  const isDone = todayStatus === 'done';
  const isSkipped = todayStatus === 'skipped';
  const isWeekly = item.weeklyTarget != null && item.weeklyTarget > 0;

  // Serializa los toques: la dirección del toggle se lee de isDone al render
  const busyRef = React.useRef(false);

  const handleDone = async () => {
    if (busyRef.current) return;
    busyRef.current = true;
    try {
      scale.value = withSequence(
        withTiming(0.82, { duration: 90 }),
        withSpring(1, { damping: 8, stiffness: 220 }),
      );
      if (isDone) {
        // Toggle: done → pending.
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        await setTodayStatus(item.id, 'pending');
      } else {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        await setTodayStatus(item.id, 'done');
        // Milestone solo para hábitos diarios (la racha semanal va en semanas).
        if (!isWeekly) {
          const doneDates = await habitService.getDoneDatesForHabit(item.id);
          const newStreak = calculateStreak(doneDates);
          if (isMilestone(newStreak)) {
            onMilestone({ id: item.id, name: item.name, streak: newStreak, color: habitColor });
          }
        }
      }
    } finally {
      busyRef.current = false;
    }
  };

  const handleSkip = async () => {
    if (busyRef.current) return;
    busyRef.current = true;
    try {
      // Toggle: skipped ↔ pending.
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      await setTodayStatus(item.id, isSkipped ? 'pending' : 'skipped');
    } finally {
      busyRef.current = false;
    }
  };

  const swipeableRef = React.useRef<SwipeableMethods>(null);

  const confirmDelete = () => {
    Alert.alert(
      t('home.deleteConfirm.title'),
      t('home.deleteConfirm.message', { name: item.name }),
      [
        {
          text: t('common.cancel'),
          style: 'cancel',
          onPress: () => swipeableRef.current?.close(),
        },
        {
          text: `${t('common.delete')} "${item.name}"`,
          style: 'destructive',
          onPress: () => removeHabit(item.id),
        },
      ],
    );
  };

  const handleLongPress = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    confirmDelete();
  };

  const renderRightActions = (
    _progress: SharedValue<number>,
    drag: SharedValue<number>,
  ) => (
    <SwipeDeleteAction
      drag={drag}
      label={t('common.delete')}
      styles={styles}
      onPress={() => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
        confirmDelete();
      }}
    />
  );

  return (
    <ReanimatedSwipeable
      ref={swipeableRef}
      friction={2}
      rightThreshold={40}
      overshootRight={false}
      renderRightActions={renderRightActions}
      containerStyle={styles.swipeContainer}
    >
      <Pressable
        style={({ pressed }) => [
          styles.habitCard,
          { backgroundColor: cardBg, borderColor: cardBorder },
          pressed && styles.habitCardPressed,
        ]}
        onPress={() => navigation.navigate('HabitDetail', { habitId: item.id })}
        onLongPress={handleLongPress}
        delayLongPress={400}
      >
        <View style={[styles.colorBar, { backgroundColor: habitColor }]} />
        <View style={styles.habitInfo}>
          <Text style={styles.habitName}>{item.name}</Text>
          {item.anchor && (
            <View style={styles.anchorRow}>
              <Link2 size={12} color={colors.textSecondary} />
              <Text style={styles.anchorText}>
                {t('home.anchor', { anchor: item.anchor })}
              </Text>
            </View>
          )}
          <View style={styles.detailsRow}>
            <View style={styles.streakBadge}>
              <Flame size={14} color={colors.streakFg} />
              <Text style={styles.streakText}>{streak}</Text>
            </View>
            {item.reminders && item.reminders.length > 0 && (
              <View style={styles.reminderBadge}>
                <Bell size={12} color={colors.reminderFg} />
                <Text style={styles.reminderText}>
                  {item.reminders.length === 1
                    ? `${String(item.reminders[0].hour).padStart(2, '0')}:${String(item.reminders[0].minute).padStart(2, '0')}`
                    : `×${item.reminders.length}`}
                </Text>
              </View>
            )}
            {isWeekly && (
              <View style={styles.weekBadge}>
                <CalendarDays size={12} color={colors.reminderFg} />
                <Text style={styles.weekText}>
                  {t('home.weekProgress', {
                    done: weekDone,
                    target: item.weeklyTarget,
                  })}
                </Text>
              </View>
            )}
          </View>
        </View>

        <View style={styles.stateButtons}>
          <TouchableOpacity
            style={[styles.stateBtn, isSkipped && styles.stateBtnSkipped]}
            onPress={handleSkip}
            activeOpacity={0.7}
          >
            <X
              color={isSkipped ? 'white' : colors.textSecondary}
              size={20}
              strokeWidth={3}
            />
          </TouchableOpacity>
          <Animated.View style={animatedCheckStyle}>
            <TouchableOpacity
              style={[
                styles.stateBtn,
                isDone && { backgroundColor: habitColor, ...glow(habitColor) },
              ]}
              onPress={handleDone}
              activeOpacity={0.7}
            >
              <Check
                color={isDone ? 'white' : colors.textSecondary}
                size={20}
                strokeWidth={3}
              />
            </TouchableOpacity>
          </Animated.View>
        </View>
      </Pressable>
    </ReanimatedSwipeable>
  );
};

// Acción roja revelada al deslizar la card hacia la izquierda.
const SwipeDeleteAction = ({
  drag,
  onPress,
  label,
  styles,
}: {
  drag: SharedValue<number>;
  onPress: () => void;
  label: string;
  styles: ReturnType<typeof makeStyles>;
}) => {
  const animStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: drag.value + SWIPE_ACTION_WIDTH }],
  }));
  return (
    <Animated.View style={[styles.swipeActionContainer, animStyle]}>
      <TouchableOpacity
        style={styles.swipeAction}
        onPress={onPress}
        activeOpacity={0.85}
      >
        <Trash2 size={22} color="white" />
        <Text style={styles.swipeActionText}>{label}</Text>
      </TouchableOpacity>
    </Animated.View>
  );
};

export default function HomeScreen({ navigation }: HomeScreenProps) {
  const colors = useThemeColors();
  const styles = React.useMemo(() => makeStyles(colors), [colors]);
  const { t, i18n } = useTranslation();
  const { habits, fetchHabits, setTodayStatus, removeHabit } = useHabitStore();

  // Stats por card en batch (1 query): racha (días o semanas) + progreso semanal.
  const [cardStats, setCardStats] = React.useState<
    Map<number, { streak: number; weekDone: number }>
  >(new Map());
  const [celebration, setCelebration] = React.useState<{
    name: string;
    streak: number;
    color: string;
  } | null>(null);

  const fetchAllStreaks = React.useCallback(async () => {
    if (habits.length === 0) {
      setCardStats(new Map());
      return;
    }
    const allDates = await habitService.getAllCheckInsByHabit();
    const map = new Map<number, { streak: number; weekDone: number }>();
    for (const habit of habits) {
      const done = allDates.get(habit.id) ?? [];
      const isWeekly = habit.weeklyTarget != null && habit.weeklyTarget > 0;
      const streak = isWeekly
        ? calculateWeeklyStreak(done, habit.weeklyTarget as number)
        : calculateStreak(done);
      map.set(habit.id, { streak, weekDone: doneThisWeek(done) });
    }
    setCardStats(map);
  }, [habits]);

  React.useEffect(() => {
    fetchHabits();
  }, [fetchHabits]);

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

  // Re-ejecuta cuando habits cambia (incluye después de un check-in)
  React.useEffect(() => {
    fetchAllStreaks();
  }, [fetchAllStreaks]);

  // Saludo + fecha (re-formateamos si cambia el idioma)
  const dateInfo = React.useMemo(() => {
    const now = new Date();
    const greeting = t(greetingKeyForHour(now.getHours()));
    const formatted = new Intl.DateTimeFormat(i18n.language, {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
    }).format(now);
    return { greeting, dateLabel: cap(formatted) };
  }, [t, i18n.language, today]);

  // Orden: pendientes arriba (necesitan acción), luego saltados, luego hechos.
  // Estable dentro de cada grupo.
  const sortedHabits = React.useMemo(() => {
    const rank = (h: Habit) => {
      const isWeekly = h.weeklyTarget != null && h.weeklyTarget > 0;
      if (isWeekly) {
        const done = cardStats.get(h.id)?.weekDone ?? 0;
        return done >= (h.weeklyTarget as number) ? 2 : 0;
      }
      return h.todayStatus === 'pending' ? 0 : h.todayStatus === 'skipped' ? 1 : 2;
    };
    return [...habits].sort((a, b) => rank(a) - rank(b));
  }, [habits, cardStats]);

  const completedCount = habits.filter((h) => h.todayStatus === 'done').length;

  // Un hito se celebra una sola vez por hábito y día (desmarcar/remarcar no lo repite)
  const celebratedRef = React.useRef(new Set<string>());
  const handleMilestone = (data: { id: number; name: string; streak: number; color: string }) => {
    const key = `${data.id}:${data.streak}:${localDateStr()}`;
    if (celebratedRef.current.has(key)) return;
    celebratedRef.current.add(key);
    setCelebration({ name: data.name, streak: data.streak, color: data.color });
  };

  const renderItem: ListRenderItem<Habit> = ({ item }) => (
    <HabitCard
      item={item}
      streak={cardStats.get(item.id)?.streak ?? 0}
      weekDone={cardStats.get(item.id)?.weekDone ?? 0}
      setTodayStatus={setTodayStatus}
      removeHabit={removeHabit}
      onMilestone={handleMilestone}
      navigation={navigation}
    />
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.headerText}>
          <Text style={styles.greeting}>{dateInfo.greeting}</Text>
          <Text style={styles.dateLabel}>{dateInfo.dateLabel}</Text>
          {habits.length > 0 && (
            <View style={styles.progressBadge}>
              <Check size={12} color={colors.reminderFg} strokeWidth={3} />
              <Text style={styles.progressText}>
                {t('home.progress', {
                  completed: completedCount,
                  total: habits.length,
                })}
              </Text>
            </View>
          )}
        </View>
        <TouchableOpacity
          style={styles.addButton}
          onPress={() => navigation.navigate('CreateHabit')}
        >
          <Plus color="white" size={24} />
        </TouchableOpacity>
      </View>

      <FlatList
        data={sortedHabits}
        keyExtractor={(item) => item.id.toString()}
        contentContainerStyle={styles.listContent}
        renderItem={renderItem}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <View style={styles.emptyIconWrap}>
              <Target size={56} color={colors.primary} strokeWidth={1.5} />
            </View>
            <Text style={styles.emptyTitle}>{t('home.empty.title')}</Text>
            <Text style={styles.emptySubtitle}>
              {t('home.empty.subtitle')}
            </Text>
            <TouchableOpacity
              style={styles.emptyCta}
              onPress={() => navigation.navigate('CreateHabit')}
              activeOpacity={0.85}
            >
              <Plus size={18} color="white" strokeWidth={3} />
              <Text style={styles.emptyCtaText}>{t('home.empty.cta')}</Text>
            </TouchableOpacity>
          </View>
        }
        ListFooterComponent={
          <View style={styles.footerWrap}>
            {habits.length > 0 && (
              <Text style={styles.hintText}>{t('home.hint')}</Text>
            )}
            <TouchableOpacity
              onPress={() => navigation.navigate('Legal')}
              activeOpacity={0.6}
            >
              <Text style={styles.aboutLink}>{t('home.legalLink')}</Text>
            </TouchableOpacity>
          </View>
        }
      />

      {celebration && (
        <MilestoneCelebration
          visible={!!celebration}
          habitName={celebration.name}
          streak={celebration.streak}
          color={celebration.color}
          onClose={() => setCelebration(null)}
        />
      )}
    </View>
  );
}

const makeStyles = (colors: ThemeColors) =>
  StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.background },
    // El contenedor de ReanimatedSwipeable trae overflow:hidden y recorta la sombra
    swipeContainer: { overflow: 'visible' },
    header: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'flex-start',
      paddingHorizontal: 22,
      paddingTop: 64,
      paddingBottom: 24,
    },
    headerText: { flex: 1 },
    greeting: {
      fontSize: 28,
      fontWeight: '800',
      color: colors.textMain,
      letterSpacing: -0.5,
    },
    dateLabel: {
      fontSize: 14,
      color: colors.textSecondary,
      marginTop: 3,
      fontWeight: '500',
    },
    progressBadge: {
      flexDirection: 'row',
      alignItems: 'center',
      alignSelf: 'flex-start',
      gap: 5,
      backgroundColor: colors.reminderBg,
      paddingHorizontal: 12,
      paddingVertical: 6,
      borderRadius: radius.pill,
      marginTop: 12,
    },
    progressText: {
      fontSize: 12,
      fontWeight: '700',
      color: colors.reminderFg,
    },
    addButton: {
      backgroundColor: colors.primary,
      width: 48,
      height: 48,
      borderRadius: radius.lg,
      justifyContent: 'center',
      alignItems: 'center',
      marginTop: 2,
      ...glow(colors.primary),
    },
    listContent: { paddingHorizontal: 22, paddingTop: 4, paddingBottom: 110 },
    habitCard: {
      backgroundColor: colors.surface,
      padding: 18,
      borderRadius: radius.xl,
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: 14,
      borderWidth: 1,
      borderColor: colors.border,
      ...shadow.card,
    },
    habitCardPressed: {
      transform: [{ scale: 0.98 }],
      opacity: 0.92,
    },
    swipeActionContainer: {
      width: SWIPE_ACTION_WIDTH,
      marginBottom: 14,
    },
    swipeAction: {
      flex: 1,
      backgroundColor: colors.error,
      borderTopRightRadius: radius.xl,
      borderBottomRightRadius: radius.xl,
      justifyContent: 'center',
      alignItems: 'center',
      gap: 4,
    },
    swipeActionText: {
      color: 'white',
      fontSize: 12,
      fontWeight: '700',
    },
    colorBar: {
      position: 'absolute',
      left: 0,
      top: 16,
      bottom: 16,
      width: 6,
      borderRadius: 3,
    },
    habitInfo: { flex: 1, marginRight: 14 },
    habitName: { fontSize: 18, fontWeight: '600', color: colors.textMain, letterSpacing: -0.2 },
    anchorRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
      marginTop: 3,
    },
    anchorText: {
      fontSize: 13,
      color: colors.textSecondary,
      fontStyle: 'italic',
      flexShrink: 1,
    },
    detailsRow: {
      flexDirection: 'row',
      alignItems: 'center',
      flexWrap: 'wrap',
      gap: 8,
      marginTop: 10,
    },
    streakBadge: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 3,
      backgroundColor: colors.streakBg,
      paddingHorizontal: 8,
      paddingVertical: 4,
      borderRadius: radius.sm,
    },
    streakText: { fontSize: 12, fontWeight: 'bold', color: colors.streakFg },
    reminderBadge: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
      backgroundColor: colors.reminderBg,
      paddingHorizontal: 8,
      paddingVertical: 4,
      borderRadius: radius.sm,
    },
    reminderText: { fontSize: 12, fontWeight: '600', color: colors.reminderFg },
    weekBadge: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
      backgroundColor: colors.reminderBg,
      paddingHorizontal: 8,
      paddingVertical: 4,
      borderRadius: radius.sm,
    },
    weekText: { fontSize: 12, fontWeight: '700', color: colors.reminderFg },
    stateButtons: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
    },
    stateBtn: {
      backgroundColor: colors.border,
      width: 42,
      height: 42,
      borderRadius: radius.md,
      justifyContent: 'center',
      alignItems: 'center',
    },
    stateBtnSkipped: {
      backgroundColor: colors.error,
    },
    emptyState: {
      alignItems: 'center',
      paddingTop: 56,
      paddingHorizontal: 24,
    },
    emptyIconWrap: {
      width: 104,
      height: 104,
      borderRadius: 52,
      backgroundColor: colors.surfaceAlt,
      justifyContent: 'center',
      alignItems: 'center',
      marginBottom: 24,
    },
    emptyTitle: {
      fontSize: 24,
      fontWeight: '800',
      color: colors.textMain,
      marginBottom: 10,
      textAlign: 'center',
      letterSpacing: -0.4,
    },
    emptySubtitle: {
      fontSize: 15,
      color: colors.textSecondary,
      textAlign: 'center',
      lineHeight: 22,
      marginBottom: 28,
      maxWidth: 280,
    },
    emptyCta: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
      backgroundColor: colors.primary,
      paddingVertical: 16,
      paddingHorizontal: 28,
      borderRadius: radius.pill,
      ...glow(colors.primary),
    },
    emptyCtaText: {
      color: 'white',
      fontSize: 16,
      fontWeight: '700',
    },
    hintText: {
      textAlign: 'center',
      marginTop: 18,
      color: colors.textSecondary,
      fontSize: 13,
      fontStyle: 'italic',
    },
    footerWrap: {
      alignItems: 'center',
      gap: 10,
    },
    aboutLink: {
      marginTop: 8,
      fontSize: 12,
      color: colors.textSecondary,
      textDecorationLine: 'underline',
    },
  });
