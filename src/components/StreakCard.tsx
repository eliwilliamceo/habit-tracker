// Tarjeta de racha de P4: número grande, unidad y barra hacia el próximo hito.
import React from "react";
import { StyleSheet, Text, View } from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { useTranslation } from "react-i18next";
import { useThemeColors } from "../theme/useTheme";
import { motion, radius } from "../theme/tokens";
import { tabularNums, textStyle, type } from "../theme/typography";
import { getNextMilestone } from "../utils/milestones";

type Props = {
  streak: number;
  weekly: boolean;
  doneToday: boolean;
};

export function StreakCard({ streak, weekly, doneToday }: Props) {
  const colors = useThemeColors();
  const { t } = useTranslation();
  const next = weekly ? null : getNextMilestone(streak);
  const unit = t(weekly ? "detail.streakWeeks" : "detail.streak", { count: streak });

  return (
    <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.hairline }]}>
      <View accessible accessibilityLabel={`${t("detail.currentStreak")}: ${streak} ${unit}`}>
        <Text style={[textStyle("overline"), { color: colors.textSecondary }]}>
          {t("detail.currentStreak").toUpperCase()}
        </Text>
        <View style={styles.numberRow}>
          <Text
            style={[
              textStyle("displayXL"),
              tabularNums,
              { color: streak > 0 ? colors.streak : colors.textSecondary },
            ]}
            maxFontSizeMultiplier={type.displayXL.maxScale}
          >
            {streak}
          </Text>
          <Text style={[textStyle("title"), styles.unit, { color: colors.textPrimary }]}>{unit}</Text>
        </View>
      </View>

      {/* Un semanal puede estar hecho hoy y seguir en 0 semanas: ahí la frase sobra. */}
      {streak === 0 && !doneToday && (
        <Text style={[textStyle("caption"), styles.zero, { color: colors.textSecondary }]}>
          {t("detail.streakZero")}
        </Text>
      )}

      {next !== null && (
        <>
          <MilestoneBar fraction={streak / next} />
          <View style={styles.milestoneRow}>
            <Text style={[textStyle("caption"), { color: colors.textSecondary }]}>
              {t("detail.nextMilestoneLabel", { target: next })}
            </Text>
            <Text style={[textStyle("caption"), { color: colors.textSecondary }]}>
              {t("detail.nextMilestoneLeft", { count: next - streak })}
            </Text>
          </View>
        </>
      )}

      {!weekly && next === null && (
        <Text style={[textStyle("quote"), styles.zero, { color: colors.textSecondary }]}>
          {t("detail.allMilestones")}
        </Text>
      )}
    </View>
  );
}

function MilestoneBar({ fraction }: { fraction: number }) {
  const colors = useThemeColors();
  const reduceMotion = useReducedMotion();
  const progress = useSharedValue(fraction);
  React.useEffect(() => {
    progress.value = reduceMotion
      ? fraction
      : withTiming(fraction, { duration: motion.slow, easing: Easing.out(Easing.cubic) });
  }, [fraction, reduceMotion, progress]);
  const fill = useAnimatedStyle(() => ({ width: `${progress.value * 100}%` }));

  return (
    <View style={[styles.track, { backgroundColor: colors.track }]}>
      <Animated.View style={[styles.fill, { backgroundColor: colors.inverse }, fill]} />
    </View>
  );
}

const styles = StyleSheet.create({
  card: { padding: 20, borderRadius: radius.xxl, borderWidth: 1 },
  numberRow: { flexDirection: "row", flexWrap: "wrap", alignItems: "baseline", columnGap: 10, marginTop: 2 },
  unit: { flexShrink: 1 },
  zero: { marginTop: 8 },
  track: { height: 6, borderRadius: 3, marginTop: 12, overflow: "hidden" },
  fill: { height: 6, borderRadius: 3 },
  milestoneRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    columnGap: 12,
    marginTop: 8,
  },
});
