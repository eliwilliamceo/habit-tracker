// C3 · ProgressCard: anillo + frase según el progreso de hoy.
// Con fontScale ≥ 1,6 el anillo baja a 80 y la frase pasa debajo.
import React from "react";
import { StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { useTranslation } from "react-i18next";
import { useThemeColors } from "../theme/useTheme";
import { radius } from "../theme/tokens";
import { textStyle } from "../theme/typography";
import { ProgressRing } from "./ProgressRing";

type Props = {
  done: number;
  total: number;
  // "HH:MM" del próximo recordatorio pendiente después de ahora, o null.
  nextReminder: string | null;
};

export function ProgressCard({ done, total, nextReminder }: Props) {
  const colors = useThemeColors();
  const { t } = useTranslation();
  const { fontScale } = useWindowDimensions();
  const huge = fontScale >= 1.6;

  const left = Math.max(total - done, 0);
  let title: string;
  let body: string;
  if (done === 0) {
    title = t("home.progressCard.none");
    body = t("home.progressCard.noneBody", { count: total });
  } else if (done >= total) {
    title = t("home.progressCard.done");
    body = t("home.progressCard.doneBody");
  } else {
    title = done / total < 0.5 ? t("home.progressCard.started") : t("home.progressCard.onTrack");
    body = t("home.progressCard.left", { count: left });
    if (nextReminder) body += " " + t("home.progressCard.nextReminder", { time: nextReminder });
  }

  return (
    <View
      style={[
        styles.card,
        { backgroundColor: colors.surface, borderColor: colors.hairline },
        huge ? styles.column : styles.row,
      ]}
      accessible
      accessibilityLabel={`${t("home.progressCard.a11y", { done, total })} ${title}`}
    >
      <ProgressRing done={done} total={total} size={huge ? 80 : 104} />
      <View style={huge ? styles.textBelow : styles.textSide}>
        <Text style={[textStyle("title"), { color: colors.textPrimary }]}>{title}</Text>
        <Text style={[textStyle("bodySmall"), styles.body, { color: colors.textSecondary }]}>{body}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { padding: 20, borderRadius: radius.xxl, borderWidth: 1 },
  row: { flexDirection: "row", alignItems: "center" },
  column: { flexDirection: "column", alignItems: "flex-start" },
  textSide: { flex: 1, marginLeft: 20 },
  textBelow: { marginTop: 16 },
  body: { marginTop: 6 },
});
