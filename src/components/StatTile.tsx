// C7 · StatTile y su fila de 3. Con fontScale ≥ 1,3 se apilan y cada tile pasa a
// horizontal (etiqueta a la izquierda, valor a la derecha).
import React from "react";
import { StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { useThemeColors } from "../theme/useTheme";
import { radius } from "../theme/tokens";
import { textStyle, type } from "../theme/typography";

export function StatTile({ label, value }: { label: string; value: string }) {
  const colors = useThemeColors();
  const large = useWindowDimensions().fontScale >= 1.3;
  return (
    <View
      accessible
      accessibilityLabel={`${label}: ${value}`}
      style={[
        styles.tile,
        { backgroundColor: colors.surface, borderColor: colors.hairline },
        large ? styles.horizontal : styles.vertical,
      ]}
    >
      <Text style={[textStyle("caption"), large && styles.shrink, { color: colors.textSecondary }]}>{label}</Text>
      <Text
        style={[textStyle("numeralM"), !large && styles.value, { color: colors.textPrimary }]}
        maxFontSizeMultiplier={type.numeralM.maxScale}
      >
        {value}
      </Text>
    </View>
  );
}

export function StatRow({ children }: { children: React.ReactNode }) {
  const large = useWindowDimensions().fontScale >= 1.3;
  return <View style={[styles.row, large && styles.column]}>{children}</View>;
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", gap: 10 },
  column: { flexDirection: "column" },
  tile: { paddingVertical: 12, paddingHorizontal: 14, borderRadius: radius.lg, borderWidth: 1 },
  vertical: { flex: 1, justifyContent: "space-between" },
  horizontal: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 12 },
  shrink: { flexShrink: 1 },
  value: { marginTop: 2 },
});
