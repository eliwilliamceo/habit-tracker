// C10 · Botones: primario, secundario, texto y destructivo (design/02-componentes.md).
import React from "react";
import { Pressable, StyleSheet, Text, type StyleProp, type ViewStyle } from "react-native";
import { useThemeColors } from "../theme/useTheme";
import { motion, radius } from "../theme/tokens";
import { textStyle } from "../theme/typography";

type Variant = "primary" | "secondary" | "text" | "destructive";

type Props = {
  label: string;
  onPress: () => void;
  variant?: Variant;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
  accessibilityHint?: string;
};

export function Button({ label, onPress, variant = "primary", disabled, style, accessibilityHint }: Props) {
  const colors = useThemeColors();

  const container: ViewStyle =
    variant === "primary"
      ? { backgroundColor: colors.inverse, minHeight: 56, borderRadius: radius.pill, paddingHorizontal: 28 }
      : variant === "secondary"
        ? {
            backgroundColor: colors.surface,
            borderColor: colors.hairline,
            borderWidth: 1,
            minHeight: 56,
            borderRadius: radius.pill,
            paddingHorizontal: 28,
          }
        : { minHeight: variant === "destructive" ? 52 : 44, paddingHorizontal: 8 };

  const textColor =
    variant === "primary" ? colors.onInverse : variant === "destructive" ? colors.danger : colors.textPrimary;

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityState={{ disabled: !!disabled }}
      accessibilityHint={accessibilityHint}
      style={({ pressed }) => [
        styles.base,
        container,
        disabled && styles.disabled,
        pressed && !disabled && { transform: [{ scale: motion.pressScale }] },
        style,
      ]}
    >
      <Text style={[textStyle("bodyStrong"), { color: textColor, textAlign: "center" }]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: { alignItems: "center", justifyContent: "center", paddingVertical: 12 },
  disabled: { opacity: 0.4 },
});
