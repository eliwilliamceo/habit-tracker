import React from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import {
  ArrowLeft,
  Flame,
  Trophy,
  CheckCircle2,
  Percent,
  Bell,
  Link2,
  Pencil,
  CalendarDays,
} from "lucide-react-native";
import { useTranslation } from "react-i18next";
import { ThemeColors } from "../theme/colors";
import { useThemeColors, useIsDark } from "../theme/useTheme";
import { habitService } from "../services/habitService";
import { useHabitStore } from "../store/useHabitStore";
import {
  buildHabitStats,
  HabitStats,
  HeatmapCell,
} from "../utils/habitStats";
import { formatTime } from "../utils/time";
import { HabitDetailScreenProps } from "../navigation/types";
import { radius } from "../theme/tokens";
import { resolveHabitColor } from "../theme/habitColors";
import { getNextMilestone, getReachedMilestone } from "../utils/milestones";

export default function HabitDetailScreen({ route, navigation }: HabitDetailScreenProps) {
  const colors = useThemeColors();
  const isDark = useIsDark();
  const styles = React.useMemo(() => makeStyles(colors), [colors]);
  const { t } = useTranslation();
  const weekLabels = t("detail.weekDays", { returnObjects: true }) as string[];

  const { habitId } = route.params as { habitId: number };
  const habit = useHabitStore((state) =>
    state.habits.find((h) => h.id === habitId),
  );
  const [stats, setStats] = React.useState<HabitStats | null>(null);

  useFocusEffect(
    React.useCallback(() => {
      let cancelled = false;
      const load = async () => {
        const dates = await habitService.getCheckInsForHabit(habitId);
        if (!cancelled) setStats(buildHabitStats(dates, habit?.weeklyTarget));
      };
      load();
      return () => {
        cancelled = true;
      };
    }, [habitId, habit?.weeklyTarget]),
  );

  React.useEffect(() => {
    if (!habit) navigation.goBack();
  }, [habit, navigation]);

  if (!habit || !stats) {
    return <View style={styles.container} />;
  }

  const habitColor = resolveHabitColor(habit.color, isDark ? "dark" : "light");
  const skippedColor = colors.skipped;
  const nextMilestone = getNextMilestone(stats.currentStreak);
  const reachedMilestone = getReachedMilestone(stats.currentStreak);
  const milestonePct =
    nextMilestone !== null
      ? Math.round(
          ((stats.currentStreak - reachedMilestone) /
            (nextMilestone - reachedMilestone)) *
            100,
        )
      : 100;
  const reminders = habit.reminders ?? [];
  const isWeekly = habit.weeklyTarget != null && habit.weeklyTarget > 0;

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.iconBtn}
          onPress={() => navigation.goBack()}
        >
          <ArrowLeft size={24} color={colors.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.title} numberOfLines={2}>
          {habit.name}
        </Text>
        <TouchableOpacity
          style={styles.iconBtn}
          onPress={() =>
            navigation.navigate("CreateHabit", { habitId: habit.id })
          }
        >
          <Pencil size={20} color={colors.textPrimary} />
        </TouchableOpacity>
      </View>

      <View style={styles.hero}>
        <View style={styles.heroFlameRow}>
          <Flame size={36} color={habitColor} fill={habitColor} />
          <Text style={styles.heroNumber}>{stats.currentStreak}</Text>
        </View>
        <Text style={styles.heroLabel}>
          {t(isWeekly ? "detail.streakWeeks" : "detail.streak", {
            count: stats.currentStreak,
          })}
        </Text>
        {!isWeekly && nextMilestone !== null && (
          <View style={styles.milestoneWrap}>
            <View style={styles.milestoneTrack}>
              <View style={{ flex: milestonePct, backgroundColor: habitColor }} />
              <View style={{ flex: 100 - milestonePct }} />
            </View>
            <Text style={styles.milestoneText}>
              {t("detail.nextMilestone", {
                count: nextMilestone - stats.currentStreak,
                target: nextMilestone,
              })}
            </Text>
          </View>
        )}
      </View>

      <View style={styles.statsRow}>
        <StatCard
          styles={styles}
          icon={<Trophy size={18} color={colors.streak} />}
          value={stats.bestStreak.toString()}
          label={t("detail.bestStreak")}
          unit={t(isWeekly ? "detail.bestStreakWeeksUnit" : "detail.bestStreakUnit", {
            count: stats.bestStreak,
          })}
        />
        <StatCard
          styles={styles}
          icon={<CheckCircle2 size={18} color={habitColor} />}
          value={stats.totalCheckins.toString()}
          label={t("detail.total")}
          unit={t("detail.totalUnit", { count: stats.totalCheckins })}
        />
        <StatCard
          styles={styles}
          icon={<Percent size={18} color={colors.inverse} />}
          value={Math.round(stats.last30DaysRate * 100).toString()}
          label={t("detail.last30Days")}
          unit="%"
        />
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>{t("detail.heatmapTitle")}</Text>
        <View style={styles.weekHeaders}>
          {weekLabels.map((label, i) => (
            <Text key={i} style={styles.weekHeader}>
              {label}
            </Text>
          ))}
        </View>
        <View>
          {stats.heatmap.map((week, wi) => (
            <View key={wi} style={styles.heatmapRow}>
              {week.map((cell, ci) => (
                <HeatmapCellView
                  key={ci}
                  cell={cell}
                  styles={styles}
                  color={habitColor}
                  skippedColor={skippedColor}
                  todayRingOnDone={colors.textPrimary}
                />
              ))}
            </View>
          ))}
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>{t("detail.configTitle")}</Text>
        <View style={styles.infoRow}>
          <CalendarDays size={16} color={colors.textSecondary} />
          <Text style={styles.infoText}>
            {`${t("detail.freqLabel")}: ${
              isWeekly
                ? t("detail.freqWeekly", { count: habit.weeklyTarget ?? 0 })
                : t("detail.freqDaily")
            }`}
          </Text>
        </View>
        {habit.anchor && (
          <View style={styles.infoRow}>
            <Link2 size={16} color={colors.textSecondary} />
            <Text style={styles.infoText}>
              {t("detail.configAnchor", { anchor: habit.anchor })}
            </Text>
          </View>
        )}
        {reminders.length === 1 && (
          <View style={styles.infoRow}>
            <Bell size={16} color={colors.inverse} />
            <Text style={styles.infoText}>
              {t("detail.configReminder", {
                time: formatTime(reminders[0].hour, reminders[0].minute),
              })}
            </Text>
          </View>
        )}
        {reminders.length > 1 && (
          <View>
            <View style={styles.infoRow}>
              <Bell size={16} color={colors.inverse} />
              <Text style={styles.infoText}>
                {t("detail.configRemindersMultiple")}
              </Text>
            </View>
            <View style={styles.reminderChips}>
              {reminders.map((r) => (
                <View key={r.id} style={styles.reminderChip}>
                  <Text style={styles.reminderChipText}>
                    {formatTime(r.hour, r.minute)}
                  </Text>
                </View>
              ))}
            </View>
          </View>
        )}
      </View>
    </ScrollView>
  );
}

const StatCard = ({
  styles,
  icon,
  value,
  label,
  unit,
}: {
  styles: ReturnType<typeof makeStyles>;
  icon: React.ReactNode;
  value: string;
  label: string;
  unit?: string;
}) => (
  <View style={styles.statCard}>
    {icon}
    <Text style={styles.statValue}>
      {value}
      {unit ? <Text style={styles.statUnit}> {unit}</Text> : null}
    </Text>
    <Text style={styles.statLabel}>{label}</Text>
  </View>
);

const HeatmapCellView = ({
  cell,
  styles,
  color,
  skippedColor,
  todayRingOnDone,
}: {
  cell: HeatmapCell;
  styles: ReturnType<typeof makeStyles>;
  color: string;
  skippedColor: string;
  todayRingOnDone: string;
}) => {
  const style = [
    styles.cellSquare,
    cell.state === "future" && styles.cellFuture,
    cell.state === "empty" && styles.cellEmpty,
    cell.state === "done" && { backgroundColor: color },
    cell.state === "skipped" && { backgroundColor: skippedColor },
    cell.isToday && styles.cellToday,
    // Sobre una celda hecha (fondo = color del hábito) el anillo usa otro tono
    cell.isToday && { borderColor: cell.state === "done" ? todayRingOnDone : color },
  ];
  return <View style={style} />;
};

const makeStyles = (colors: ThemeColors) =>
  StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.bg },
    content: { padding: 22, paddingTop: 64, paddingBottom: 48 },

    header: {
      flexDirection: "row",
      alignItems: "center",
      gap: 12,
      marginBottom: 28,
    },
    iconBtn: {
      width: 44,
      height: 44,
      borderRadius: radius.md,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.hairline,
      justifyContent: "center",
      alignItems: "center",
    },
    title: {
      flex: 1,
      fontSize: 24,
      fontWeight: "800",
      color: colors.textPrimary,
      letterSpacing: -0.4,
    },

    hero: {
      backgroundColor: colors.surface,
      borderRadius: radius.xl,
      paddingVertical: 32,
      alignItems: "center",
      borderWidth: 1,
      borderColor: colors.hairline,
      marginBottom: 16,

    },
    heroFlameRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: 8,
    },
    heroNumber: {
      fontSize: 64,
      fontWeight: "800",
      color: colors.textPrimary,
      lineHeight: 72,
      letterSpacing: -1.5,
    },
    heroLabel: {
      fontSize: 14,
      color: colors.textSecondary,
      marginTop: 4,
      fontWeight: "500",
    },
    milestoneWrap: {
      marginTop: 18,
      width: "70%",
      alignItems: "center",
    },
    milestoneTrack: {
      flexDirection: "row",
      width: "100%",
      height: 6,
      borderRadius: 3,
      backgroundColor: colors.hairline,
      overflow: "hidden",
    },
    milestoneText: {
      fontSize: 12,
      color: colors.textSecondary,
      marginTop: 8,
      fontWeight: "600",
    },

    statsRow: {
      flexDirection: "row",
      gap: 10,
      marginBottom: 24,
    },
    statCard: {
      flex: 1,
      backgroundColor: colors.surface,
      padding: 16,
      borderRadius: radius.lg,
      borderWidth: 1,
      borderColor: colors.hairline,
      gap: 6,

    },
    statValue: {
      fontSize: 22,
      fontWeight: "700",
      color: colors.textPrimary,
    },
    statUnit: {
      fontSize: 13,
      fontWeight: "500",
      color: colors.textSecondary,
    },
    statLabel: {
      fontSize: 12,
      color: colors.textSecondary,
      fontWeight: "500",
    },

    section: { marginBottom: 24 },
    sectionTitle: {
      fontSize: 16,
      fontWeight: "700",
      color: colors.textPrimary,
      marginBottom: 12,
    },

    weekHeaders: {
      flexDirection: "row",
      marginBottom: 6,
    },
    weekHeader: {
      flex: 1,
      textAlign: "center",
      fontSize: 11,
      fontWeight: "600",
      color: colors.textSecondary,
    },
    heatmapRow: {
      flexDirection: "row",
      marginBottom: 4,
    },
    cellSquare: {
      flex: 1,
      aspectRatio: 1,
      marginHorizontal: 2,
      borderRadius: 6,
    },
    cellEmpty: { backgroundColor: colors.hairline },
    cellFuture: { backgroundColor: "transparent" },
    cellToday: {
      borderWidth: 2,
      borderColor: colors.inverse,
    },

    infoRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: 8,
      paddingVertical: 8,
    },
    infoText: {
      fontSize: 14,
      color: colors.textPrimary,
      flex: 1,
    },
    reminderChips: {
      flexDirection: "row",
      flexWrap: "wrap",
      gap: 8,
      marginTop: 8,
      marginLeft: 24,
    },
    reminderChip: {
      backgroundColor: colors.track,
      paddingHorizontal: 12,
      paddingVertical: 6,
      borderRadius: radius.pill,
    },
    reminderChipText: {
      fontSize: 13,
      fontWeight: "700",
      color: colors.textPrimary,
    },
  });
