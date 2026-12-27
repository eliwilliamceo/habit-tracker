// C8 · Heatmap: calendario de 5 semanas (lunes a domingo) dentro de una tarjeta.
import React from "react";
import { StyleSheet, Text, useWindowDimensions, View, type ViewStyle } from "react-native";
import { useTranslation } from "react-i18next";
import { useThemeColors } from "../theme/useTheme";
import type { ThemeColors } from "../theme/colors";
import { radius } from "../theme/tokens";
import { textStyle } from "../theme/typography";
import type { HeatmapCell } from "../utils/habitStats";

const cellStyle = (state: HeatmapCell["state"], colors: ThemeColors): ViewStyle => {
  switch (state) {
    case "done":
      return { backgroundColor: colors.inverse };
    case "skipped":
      return { borderWidth: 1.5, borderStyle: "dashed", borderColor: colors.skipped };
    case "empty":
      return { backgroundColor: colors.track };
    case "future":
      return { borderWidth: 1, borderColor: colors.hairline };
    case "before":
      return {};
  }
};

export function Heatmap({ weeks }: { weeks: HeatmapCell[][] }) {
  const colors = useThemeColors();
  const { t } = useTranslation();
  const { fontScale } = useWindowDimensions();
  const cellHeight = 30 * Math.min(Math.max(fontScale, 1), 1.4);
  const weekDays = t("detail.weekDays", { returnObjects: true }) as string[];

  const cells = weeks.flat();
  const count = (state: HeatmapCell["state"]) => cells.filter((c) => c.state === state).length;
  const done = count("done");
  const skipped = count("skipped");
  const legend = ["done", "skipped", "empty"] as const;

  return (
    <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.hairline }]}>
      <Text style={[textStyle("overline"), styles.title, { color: colors.textSecondary }]} accessibilityRole="header">
        {t("detail.heatmapTitle").toUpperCase()}
      </Text>

      <View
        accessible
        accessibilityLabel={t("detail.heatmapA11y", { done, skipped, days: done + skipped + count("empty") })}
        style={styles.grid}
      >
        <View style={styles.week}>
          {weekDays.map((d, i) => (
            <Text key={i} style={[textStyle("micro"), styles.weekDay, { color: colors.textSecondary }]}>
              {d}
            </Text>
          ))}
        </View>
        {weeks.map((week) => (
          <View key={week[0].date} style={styles.week}>
            {week.map((c) => (
              <View
                key={c.date}
                style={[
                  styles.cell,
                  { height: cellHeight },
                  cellStyle(c.state, colors),
                  c.isToday && { borderWidth: 2, borderStyle: "solid", borderColor: colors.streak },
                ]}
              >
                {c.isToday && (
                  <Text
                    style={[
                      textStyle("micro"),
                      { color: c.state === "done" ? colors.onInverse : colors.textPrimary },
                    ]}
                    // La celda deja de crecer en 1,4: el número también.
                    maxFontSizeMultiplier={1.4}
                  >
                    {Number(c.date.slice(8))}
                  </Text>
                )}
              </View>
            ))}
          </View>
        ))}
      </View>

      <View style={styles.legend}>
        {legend.map((state) => (
          <View key={state} style={styles.legendItem}>
            <View style={[styles.swatch, cellStyle(state, colors)]} />
            <Text style={[textStyle("caption"), { color: colors.textSecondary }]}>{t(`detail.legend.${state}`)}</Text>
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { padding: 16, borderRadius: radius.xxl, borderWidth: 1 },
  title: { marginBottom: 10 },
  grid: { gap: 6 },
  week: { flexDirection: "row", gap: 6 },
  weekDay: { flex: 1, textAlign: "center" },
  cell: { flex: 1, borderRadius: radius.xs, alignItems: "center", justifyContent: "center" },
  legend: { flexDirection: "row", flexWrap: "wrap", columnGap: 16, rowGap: 6, marginTop: 10 },
  legendItem: { flexDirection: "row", alignItems: "center", gap: 6 },
  swatch: { width: 12, height: 12, borderRadius: 3 },
});
