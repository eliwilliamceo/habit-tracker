// P4 · Detalle del hábito (design/03-pantallas.md).
import React from "react";
import { Alert, Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { ArrowLeft, Ellipsis, Pencil, Trash2 } from "lucide-react-native";
import { useTranslation } from "react-i18next";
import { useThemeColors } from "../theme/useTheme";
import { icon, layout, radius } from "../theme/tokens";
import { textStyle, type } from "../theme/typography";
import { habitService } from "../services/habitService";
import { useHabitStore, type CheckStatus } from "../store/useHabitStore";
import { useCheckIn } from "../hooks/useCheckIn";
import { buildHabitStats, type CheckMark } from "../utils/habitStats";
import { localDateStr } from "../utils/date";
import { formatTime } from "../utils/time";
import type { HabitDetailScreenProps } from "../navigation/types";
import { ActionSheet, type SheetAction } from "../components/ActionSheet";
import { Button } from "../components/Button";
import { HabitIcon } from "../components/HabitIcon";
import { Heatmap } from "../components/Heatmap";
import { IconButton } from "../components/IconButton";
import { MilestoneCelebration } from "../components/MilestoneCelebration";
import { SegmentedControl } from "../components/SegmentedControl";
import { StatRow, StatTile } from "../components/StatTile";
import { StreakCard } from "../components/StreakCard";

const STATUSES: CheckStatus[] = ["pending", "done", "skipped"];

const lowerFirst = (s: string) => s.charAt(0).toLowerCase() + s.slice(1);

export default function HabitDetailScreen({ route, navigation }: HabitDetailScreenProps) {
  const colors = useThemeColors();
  const insets = useSafeAreaInsets();
  const { t, i18n } = useTranslation();
  const largeText = useWindowDimensions().fontScale >= 1.3;

  const { habitId } = route.params;
  const habit = useHabitStore((state) => state.habits.find((h) => h.id === habitId));
  const removeHabit = useHabitStore((state) => state.removeHabit);
  const { changeStatus, celebration, closeCelebration } = useCheckIn();
  const [sheetOpen, setSheetOpen] = React.useState(false);
  const deletingRef = React.useRef(false);

  // undefined = cargando; null = la lectura falló (se ocultan racha y calendario).
  const [marks, setMarks] = React.useState<CheckMark[] | null | undefined>(undefined);
  const today = localDateStr();

  useFocusEffect(
    React.useCallback(() => {
      let cancelled = false;
      habitService
        .getCheckInsForHabit(habitId)
        .then((rows) => {
          if (!cancelled) setMarks(rows);
        })
        .catch((error) => {
          console.error("Error loading check-ins:", error);
          if (!cancelled) setMarks((prev) => prev ?? null);
        });
      return () => {
        cancelled = true;
      };
      // `today` fuerza la recarga al cambiar de día.
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [habitId, today]),
  );

  // El día de hoy sale siempre del store: control, racha y calendario cambian a la vez.
  const todayStatus = habit?.todayStatus;
  const weeklyTarget = habit?.weeklyTarget;
  const createdOn = habit?.createdOn;
  const stats = React.useMemo(() => {
    if (!marks) return null;
    const current = marks.filter((m) => m.date !== today);
    if (todayStatus === "done" || todayStatus === "skipped") current.push({ date: today, status: todayStatus });
    return buildHabitStats(current, weeklyTarget, createdOn);
  }, [marks, today, todayStatus, weeklyTarget, createdOn]);

  // Sin hábito: si se acaba de eliminar aquí se vuelve sin más; si no, se avisa.
  const missing = !habit;
  React.useEffect(() => {
    if (!missing) return;
    if (deletingRef.current) {
      navigation.goBack();
      return;
    }
    Alert.alert(t("create.editNotFound.title"), t("create.editNotFound.body"), [
      { text: t("common.ok"), onPress: () => navigation.goBack() },
    ]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [missing]);

  if (!habit || marks === undefined) {
    return <View style={[styles.container, { backgroundColor: colors.bg }]} />;
  }

  const isWeekly = habit.weeklyTarget != null && habit.weeklyTarget > 0;
  const frequency = isWeekly
    ? t("detail.freqWeekly", { count: habit.weeklyTarget as number })
    : t("detail.freqDaily");
  const routine = habit.anchor ? t("detail.configAnchor", { anchor: habit.anchor }) : null;
  const reminders = habit.reminders.map((r) => formatTime(r.hour, r.minute)).join(" · ");
  const percent = (rate: number) =>
    new Intl.NumberFormat(i18n.language, { style: "percent", maximumFractionDigits: 0 }).format(rate);

  const openEdit = () => navigation.navigate("CreateHabit", { habitId: habit.id });

  const confirmDelete = () => {
    Alert.alert(t("home.deleteConfirm.title"), t("home.deleteConfirm.message", { name: habit.name }), [
      { text: t("common.cancel"), style: "cancel" },
      {
        text: `${t("common.delete")} "${habit.name}"`,
        style: "destructive",
        onPress: async () => {
          deletingRef.current = true;
          await removeHabit(habit.id);
          // removeHabit no lanza si falla: el hábito sigue y se puede reintentar.
          if (useHabitStore.getState().habits.some((h) => h.id === habit.id)) deletingRef.current = false;
        },
      },
    ]);
  };

  const sheetActions: SheetAction[] = [
    {
      key: "edit",
      label: t("actions.edit"),
      Icon: Pencil,
      onPress: () => {
        setSheetOpen(false);
        openEdit();
      },
    },
    {
      key: "delete",
      label: t("actions.delete"),
      Icon: Trash2,
      destructive: true,
      onPress: () => {
        setSheetOpen(false);
        confirmDelete();
      },
    },
  ];

  const settings = [
    { label: t("detail.freqLabel"), value: frequency },
    // Sin rutina se ve "—", que el lector de pantalla no debe leer.
    { label: t("detail.routine"), value: routine ?? "—", a11y: routine ?? "" },
    { label: t("detail.reminders"), value: reminders || t("detail.none") },
  ];

  return (
    <View style={[styles.container, { backgroundColor: colors.bg }]}>
      <ScrollView
        contentContainerStyle={{
          paddingHorizontal: layout.screenX,
          paddingTop: insets.top + 8,
          paddingBottom: insets.bottom + 32,
        }}
      >
        <View style={styles.topBar}>
          <IconButton Icon={ArrowLeft} label={t("a11y.back")} onPress={() => navigation.goBack()} />
          <IconButton Icon={Ellipsis} label={t("a11y.more")} onPress={() => setSheetOpen(true)} />
        </View>

        <View style={styles.identity}>
          <View style={[styles.iconBox, { backgroundColor: colors.inverse }]}>
            <HabitIcon size={icon.size.l} color={colors.onInverse} />
          </View>
          <View style={styles.identityText}>
            <Text
              style={[textStyle("displayM"), { color: colors.textPrimary }]}
              maxFontSizeMultiplier={type.displayM.maxScale}
              numberOfLines={largeText ? undefined : 3}
              accessibilityRole="header"
            >
              {habit.name}
            </Text>
            <Text style={[textStyle("bodySmall"), styles.frequency, { color: colors.textSecondary }]}>
              {frequency}
              {routine && (
                <>
                  {" · "}
                  <Text style={textStyle("quote")}>{lowerFirst(routine)}</Text>
                </>
              )}
            </Text>
          </View>
        </View>

        <Text style={[textStyle("overline"), styles.today, { color: colors.textSecondary }]}>
          {t("detail.today").toUpperCase()}
        </Text>
        <SegmentedControl
          label={t("detail.today")}
          options={STATUSES.map((s) => ({ value: s, label: t(`detail.status.${s}`) }))}
          value={habit.todayStatus}
          onChange={(status) => changeStatus(habit.id, () => status)}
        />

        {stats && (
          <>
            <View style={styles.streak}>
              <StreakCard
                streak={stats.currentStreak}
                weekly={isWeekly}
                doneToday={habit.todayStatus === "done"}
              />
            </View>
            <View style={styles.block}>
              <StatRow>
                <StatTile label={t("detail.bestStreak")} value={String(stats.bestStreak)} />
                <StatTile label={t("detail.total")} value={String(stats.totalCheckins)} />
                <StatTile label={t("detail.last30Days")} value={percent(stats.last30DaysRate)} />
              </StatRow>
            </View>
            <View style={styles.block}>
              <Heatmap weeks={stats.heatmap} />
            </View>
          </>
        )}

        <Text
          style={[textStyle("overline"), styles.settingsTitle, { color: colors.textSecondary }]}
          accessibilityRole="header"
        >
          {t("detail.settings").toUpperCase()}
        </Text>
        {settings.map((row, i) => (
          <Pressable
            key={row.label}
            onPress={openEdit}
            accessibilityRole="button"
            accessibilityLabel={[row.label, row.a11y ?? row.value].filter(Boolean).join(": ")}
            accessibilityHint={t("actions.edit")}
            style={({ pressed }) => [
              styles.settingRow,
              i > 0 && { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.hairline },
              pressed && styles.rowPressed,
            ]}
          >
            <Text style={[textStyle("body"), { color: colors.textSecondary }]}>{row.label}</Text>
            <Text style={[textStyle("bodyStrong"), styles.settingValue, { color: colors.textPrimary }]}>
              {row.value}
            </Text>
          </Pressable>
        ))}

        <Button variant="destructive" label={t("detail.delete")} onPress={confirmDelete} style={styles.delete} />
      </ScrollView>

      <ActionSheet
        visible={sheetOpen}
        title={habit.name}
        actions={sheetActions}
        onClose={() => setSheetOpen(false)}
      />

      {celebration && (
        <MilestoneCelebration
          visible
          habitName={celebration.name}
          streak={celebration.streak}
          color={celebration.color}
          onClose={closeCelebration}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  topBar: { flexDirection: "row", justifyContent: "space-between" },
  identity: { flexDirection: "row", alignItems: "center", gap: 12, marginTop: 18 },
  iconBox: {
    width: 48,
    height: 48,
    borderRadius: radius.md,
    alignItems: "center",
    justifyContent: "center",
  },
  identityText: { flex: 1 },
  frequency: { marginTop: 3 },
  today: { marginTop: 18, marginBottom: 8 },
  streak: { marginTop: 14 },
  block: { marginTop: 10 },
  settingsTitle: { marginTop: 24, marginBottom: 4 },
  settingRow: {
    minHeight: 52,
    paddingVertical: 12,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 16,
  },
  settingValue: { flexShrink: 1, textAlign: "right" },
  rowPressed: { opacity: 0.6 },
  delete: { marginTop: 24, alignSelf: "center" },
});
