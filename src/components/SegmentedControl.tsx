// Control segmentado de P4 (Pendiente · Hecho · Saltado). Con fontScale ≥ 1,3 las
// opciones pasan a filas apiladas.
import React from "react";
import { Pressable, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { useThemeColors } from "../theme/useTheme";
import { layout, radius } from "../theme/tokens";
import { fontFamily, textStyle } from "../theme/typography";

type Props<T extends string> = {
  label: string; // etiqueta accesible del grupo
  options: { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
};

export function SegmentedControl<T extends string>({ label, options, value, onChange }: Props<T>) {
  const colors = useThemeColors();
  const large = useWindowDimensions().fontScale >= 1.3;
  return (
    <View
      accessibilityRole="radiogroup"
      accessibilityLabel={label}
      style={[
        styles.container,
        { backgroundColor: colors.surface, borderColor: colors.hairline },
        large ? styles.stacked : styles.row,
      ]}
    >
      {options.map((o) => {
        const active = o.value === value;
        return (
          <Pressable
            key={o.value}
            onPress={() => onChange(o.value)}
            // El segmento mide menos que el contenedor: se completa el área de 44.
            hitSlop={large ? undefined : { top: 5, bottom: 5 }}
            accessibilityRole="radio"
            accessibilityState={{ checked: active }}
            accessibilityLabel={o.label}
            style={[
              styles.segment,
              large ? styles.segmentStacked : styles.segmentRow,
              active && { backgroundColor: colors.inverse },
            ]}
          >
            <Text
              style={[
                textStyle("bodySmall"),
                styles.text,
                { fontFamily: fontFamily.sansSemiBold, color: active ? colors.onInverse : colors.textSecondary },
              ]}
            >
              {o.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { borderWidth: 1, padding: 4 },
  row: { flexDirection: "row", minHeight: layout.minTouch, borderRadius: radius.pill },
  stacked: { borderRadius: radius.xxl },
  segment: { alignItems: "center", justifyContent: "center", borderRadius: radius.pill, paddingHorizontal: 8 },
  segmentRow: { flex: 1 },
  segmentStacked: { minHeight: layout.minTouch },
  text: { textAlign: "center" },
});
