// C11 · Chip: 40 de alto, radio pill, bodySmall con sansSemiBold.
import React from "react";
import { Pressable, StyleSheet, Text } from "react-native";
import { useThemeColors } from "../theme/useTheme";
import { layout, radius } from "../theme/tokens";
import { fontFamily, textStyle } from "../theme/typography";

type Props = {
  label: string;
  onPress: () => void;
  selected?: boolean;
};

export function Chip({ label, onPress, selected = false }: Props) {
  const colors = useThemeColors();
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected }}
      // El chip mide 40; el área táctil llega a 44.
      hitSlop={(layout.minTouch - 40) / 2}
      style={[
        styles.chip,
        selected
          ? { backgroundColor: colors.inverse, borderColor: colors.inverse }
          : { backgroundColor: colors.surface, borderColor: colors.hairline },
      ]}
    >
      <Text
        style={[
          textStyle("bodySmall"),
          { fontFamily: fontFamily.sansSemiBold, color: selected ? colors.onInverse : colors.textPrimary },
        ]}
      >
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  chip: {
    minHeight: 40,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: radius.pill,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
});
