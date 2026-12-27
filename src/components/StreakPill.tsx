// C2 · StreakPill: racha actual más larga entre los hábitos DIARIOS, en días.
// No se muestra si es 0 (el llamador pasa 0 también si no hay hábitos diarios).
import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { Flame } from "lucide-react-native";
import { useTranslation } from "react-i18next";
import { useThemeColors } from "../theme/useTheme";
import { icon, radius } from "../theme/tokens";
import { fontFamily, tabularNums, textStyle } from "../theme/typography";

export function StreakPill({ streak }: { streak: number }) {
  const colors = useThemeColors();
  const { t } = useTranslation();
  if (streak <= 0) return null;

  return (
    <View
      style={[styles.pill, { backgroundColor: colors.surface, borderColor: colors.hairline }]}
      accessible
      accessibilityLabel={t("home.streakPillA11y", { count: streak })}
    >
      <Flame size={icon.size.s} color={colors.streak} strokeWidth={icon.strokeWidth} />
      <Text
        style={[
          textStyle("numeralS"),
          tabularNums,
          styles.number,
          { color: colors.streak, fontFamily: fontFamily.serifSemiBold },
        ]}
      >
        {streak}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  pill: {
    minHeight: 38,
    paddingHorizontal: 14,
    borderRadius: radius.pill,
    borderWidth: 1,
    flexDirection: "row",
    alignItems: "center",
  },
  number: { marginLeft: 6, fontSize: 18, lineHeight: 22 },
});
