// C1 · ScreenHeader: overline (fecha u otro) + título displayL, con hueco opcional
// a la derecha. Con fontScale ≥ 1,3 el hueco baja debajo del título.
import React from "react";
import { StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useThemeColors } from "../theme/useTheme";
import { layout } from "../theme/tokens";
import { textStyle, type } from "../theme/typography";

type Props = {
  overline: string;
  // Texto que lee el lector de pantalla para la overline (p. ej. fecha sin abreviar).
  overlineA11y?: string;
  title: string;
  right?: React.ReactNode;
};

export function ScreenHeader({ overline, overlineA11y, title, right }: Props) {
  const colors = useThemeColors();
  const insets = useSafeAreaInsets();
  const { fontScale } = useWindowDimensions();
  const stacked = fontScale >= 1.3;

  return (
    <View
      style={[
        styles.container,
        { paddingTop: insets.top + layout.screenTop },
        stacked ? styles.stacked : styles.row,
      ]}
    >
      <View style={stacked ? undefined : styles.textBlock}>
        <Text
          style={[textStyle("overline"), { color: colors.textSecondary }]}
          accessibilityLabel={overlineA11y}
        >
          {overline.toUpperCase()}
        </Text>
        <Text
          style={[textStyle("displayL"), styles.title, { color: colors.textPrimary }]}
          maxFontSizeMultiplier={type.displayL.maxScale}
          accessibilityRole="header"
        >
          {title}
        </Text>
      </View>
      {right ? <View style={stacked ? styles.rightStacked : undefined}>{right}</View> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { paddingHorizontal: layout.screenX },
  row: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  stacked: { flexDirection: "column" },
  textBlock: { flex: 1 },
  title: { marginTop: 4 },
  rightStacked: { marginTop: 12, alignSelf: "flex-start" },
});
