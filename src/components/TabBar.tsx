// C6 · TabBar flotante: Hoy · [+] · Progreso (design/02-componentes.md).
import React from "react";
import { Pressable, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import type { BottomTabBarProps } from "@react-navigation/bottom-tabs";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { ChartColumn, CircleCheck, Plus } from "lucide-react-native";
import { useTranslation } from "react-i18next";
import { useIsDark, useThemeColors } from "../theme/useTheme";
import { elevation, icon, layout, radius } from "../theme/tokens";
import { fontFamily, textStyle } from "../theme/typography";

const TAB_ICONS = { Today: CircleCheck, Progress: ChartColumn } as const;
const TAB_LABEL_KEYS = { Today: "tabs.today", Progress: "tabs.progress" } as const;

export function TabBar({ state, navigation }: BottomTabBarProps) {
  const colors = useThemeColors();
  const isDark = useIsDark();
  const insets = useSafeAreaInsets();
  const { fontScale } = useWindowDimensions();
  const { t } = useTranslation();
  // Con letra muy grande (≥ 1,6) solo se ven los iconos; la etiqueta accesible se mantiene.
  const showLabels = fontScale < 1.6;

  const renderTab = (routeIndex: number) => {
    const route = state.routes[routeIndex];
    if (!route) return null;
    const name = route.name as keyof typeof TAB_ICONS;
    const Icon = TAB_ICONS[name];
    const label = t(TAB_LABEL_KEYS[name]);
    const focused = state.index === routeIndex;
    const tint = focused ? colors.textPrimary : colors.textSecondary;

    const onPress = () => {
      const event = navigation.emit({ type: "tabPress", target: route.key, canPreventDefault: true });
      if (!focused && !event.defaultPrevented) navigation.navigate(route.name);
    };

    return (
      <Pressable
        key={route.key}
        onPress={onPress}
        accessibilityRole="tab"
        accessibilityState={{ selected: focused }}
        accessibilityLabel={label}
        style={styles.tab}
      >
        <Icon size={22} color={tint} strokeWidth={icon.strokeWidth} />
        {showLabels && (
          <Text
            style={[
              textStyle("micro"),
              styles.tabLabel,
              { color: tint, fontFamily: focused ? fontFamily.sansBold : fontFamily.sansSemiBold },
            ]}
            numberOfLines={1}
          >
            {label}
          </Text>
        )}
      </Pressable>
    );
  };

  return (
    <View
      style={[
        styles.bar,
        {
          bottom: insets.bottom + layout.tabBarBottom,
          backgroundColor: colors.surface,
          borderColor: colors.hairline,
        },
        isDark ? elevation.floatingDark : elevation.floatingLight,
      ]}
    >
      {renderTab(0)}
      <Pressable
        onPress={() => navigation.getParent()?.navigate("CreateHabit")}
        accessibilityRole="button"
        accessibilityLabel={t("tabs.newHabit")}
        style={({ pressed }) => [
          styles.fab,
          { backgroundColor: colors.inverse },
          pressed && { transform: [{ scale: 0.97 }] },
        ]}
      >
        <Plus size={24} color={colors.onInverse} strokeWidth={2.25} />
      </Pressable>
      {renderTab(1)}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    position: "absolute",
    left: layout.screenX,
    right: layout.screenX,
    height: layout.tabBarHeight,
    borderRadius: radius.pill,
    borderWidth: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-around",
  },
  tab: {
    minWidth: 64,
    minHeight: 56,
    alignItems: "center",
    justifyContent: "center",
  },
  tabLabel: { marginTop: 3 },
  fab: {
    width: 52,
    height: 52,
    borderRadius: radius.pill,
    alignItems: "center",
    justifyContent: "center",
  },
});
