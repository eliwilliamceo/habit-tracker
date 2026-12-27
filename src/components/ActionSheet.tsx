// C9 · ActionSheet: hoja inferior con el nombre del hábito y filas de acción.
// Modal transparente: entra deslizando desde abajo (fundido con "reducir movimiento").
import React from "react";
import { Modal, Pressable, StyleSheet, Text, View } from "react-native";
import { useReducedMotion } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import type { LucideIcon } from "lucide-react-native";
import { useIsDark, useThemeColors } from "../theme/useTheme";
import { elevation, icon, radius } from "../theme/tokens";
import { textStyle } from "../theme/typography";

export type SheetAction = {
  key: string;
  label: string;
  Icon: LucideIcon;
  onPress: () => void;
  destructive?: boolean;
};

type Props = {
  visible: boolean;
  title: string;
  actions: SheetAction[];
  onClose: () => void;
};

export function ActionSheet({ visible, title, actions, onClose }: Props) {
  const colors = useThemeColors();
  const isDark = useIsDark();
  const insets = useSafeAreaInsets();
  const reduceMotion = useReducedMotion();

  return (
    <Modal
      visible={visible}
      transparent
      animationType={reduceMotion ? "fade" : "slide"}
      onRequestClose={onClose}
      statusBarTranslucent
    >
      <View style={styles.root}>
        <Pressable
          style={[StyleSheet.absoluteFill, { backgroundColor: colors.scrim }]}
          onPress={onClose}
          accessibilityRole="button"
          accessibilityLabel={title}
          importantForAccessibility="no"
        />
        <View
          style={[
            styles.sheet,
            { backgroundColor: colors.surface, paddingBottom: insets.bottom + 16 },
            isDark ? { borderColor: colors.hairline, borderWidth: 1 } : elevation.floatingLight,
          ]}
        >
          <View style={[styles.handle, { backgroundColor: colors.hairline }]} />
          <Text style={[textStyle("bodyStrong"), styles.title, { color: colors.textPrimary }]} accessibilityRole="header">
            {title}
          </Text>
          {actions.map((a, i) => {
            const tint = a.destructive ? colors.danger : colors.textPrimary;
            return (
              <Pressable
                key={a.key}
                onPress={a.onPress}
                accessibilityRole="button"
                accessibilityLabel={a.label}
                style={({ pressed }) => [
                  styles.row,
                  i > 0 && { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.hairline },
                  pressed && { opacity: 0.6 },
                ]}
              >
                <a.Icon size={icon.size.m} color={tint} strokeWidth={icon.strokeWidth} />
                <Text style={[textStyle("body"), styles.rowLabel, { color: tint }]}>{a.label}</Text>
              </Pressable>
            );
          })}
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, justifyContent: "flex-end" },
  sheet: {
    borderTopLeftRadius: radius.xxl,
    borderTopRightRadius: radius.xxl,
    paddingHorizontal: 20,
    paddingTop: 8,
  },
  handle: { width: 36, height: 4, borderRadius: 2, alignSelf: "center" },
  title: { marginTop: 16, marginBottom: 8 },
  row: { minHeight: 52, flexDirection: "row", alignItems: "center" },
  rowLabel: { marginLeft: 12, flex: 1 },
});
