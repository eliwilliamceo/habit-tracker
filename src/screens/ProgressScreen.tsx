// P6 · Progreso. De momento solo la cabecera y el enlace a Legal (que sale de
// Hoy); el resto del contenido llega en el paso 6.
import React from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useTranslation } from "react-i18next";
import { ScreenHeader } from "../components/ScreenHeader";
import { useThemeColors } from "../theme/useTheme";
import { layout } from "../theme/tokens";
import { textStyle } from "../theme/typography";
import type { ProgressScreenProps } from "../navigation/types";

export default function ProgressScreen({ navigation }: ProgressScreenProps) {
  const colors = useThemeColors();
  const { t } = useTranslation();

  return (
    <View style={[styles.container, { backgroundColor: colors.bg }]}>
      <ScrollView contentContainerStyle={{ paddingBottom: layout.contentBottomPad }}>
        <ScreenHeader overline={t("progress.overline")} title={t("progress.title")} />
        <Pressable
          onPress={() => navigation.navigate("Legal")}
          accessibilityRole="link"
          style={styles.legal}
        >
          <Text style={[textStyle("caption"), styles.legalText, { color: colors.textSecondary }]}>
            {t("progress.legalLink")}
          </Text>
        </Pressable>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  legal: { marginTop: 32, minHeight: 44, alignSelf: "center", justifyContent: "center", paddingHorizontal: 12 },
  legalText: { textDecorationLine: "underline", textAlign: "center" },
});
