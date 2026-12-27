// C10 · Botón de icono redondo (Volver, Más).
import React from "react";
import { Pressable, StyleSheet } from "react-native";
import type { LucideIcon } from "lucide-react-native";
import { useThemeColors } from "../theme/useTheme";
import { icon, layout, motion, radius } from "../theme/tokens";

type Props = { Icon: LucideIcon; label: string; onPress: () => void };

export function IconButton({ Icon, label, onPress }: Props) {
  const colors = useThemeColors();
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      style={({ pressed }) => [
        styles.base,
        { backgroundColor: colors.surface, borderColor: colors.hairline },
        pressed && { transform: [{ scale: motion.pressScale }] },
      ]}
    >
      <Icon size={icon.size.m} color={colors.textPrimary} strokeWidth={icon.strokeWidth} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    width: layout.minTouch,
    height: layout.minTouch,
    borderRadius: radius.pill,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
});
