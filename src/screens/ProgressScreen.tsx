// P6 · Progreso. De momento solo la cabecera: el contenido llega en el paso 6.
import React from "react";
import { ScrollView, StyleSheet, View } from "react-native";
import { useTranslation } from "react-i18next";
import { ScreenHeader } from "../components/ScreenHeader";
import { useThemeColors } from "../theme/useTheme";
import { layout } from "../theme/tokens";
import type { ProgressScreenProps } from "../navigation/types";

export default function ProgressScreen(_props: ProgressScreenProps) {
  const colors = useThemeColors();
  const { t } = useTranslation();

  return (
    <View style={[styles.container, { backgroundColor: colors.bg }]}>
      <ScrollView contentContainerStyle={{ paddingBottom: layout.contentBottomPad }}>
        <ScreenHeader overline={t("progress.overline")} title={t("progress.title")} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
});
