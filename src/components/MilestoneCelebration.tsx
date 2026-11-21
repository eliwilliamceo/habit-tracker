import React from "react";
import { Modal, Pressable, StyleSheet, Text, View } from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import * as Haptics from "expo-haptics";
import { Flame } from "lucide-react-native";
import { useTranslation } from "react-i18next";
import { useThemeColors } from "../theme/useTheme";
import { ThemeColors } from "../theme/colors";
import { radius, glow } from "../theme/tokens";
import { mixHex } from "../theme/habitColors";

type Props = {
  visible: boolean;
  habitName: string;
  streak: number;
  color: string;
  onClose: () => void;
};

export const MilestoneCelebration = ({
  visible,
  habitName,
  streak,
  color,
  onClose,
}: Props) => {
  const colors = useThemeColors();
  const styles = React.useMemo(() => makeStyles(colors), [colors]);
  const { t } = useTranslation();

  const scale = useSharedValue(0.7);
  const opacity = useSharedValue(0);

  React.useEffect(() => {
    if (visible) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      opacity.value = withTiming(1, { duration: 180 });
      scale.value = withSpring(1, { damping: 12, stiffness: 160 });
    } else {
      opacity.value = 0;
      scale.value = 0.7;
    }
  }, [visible, opacity, scale]);

  const scrimStyle = useAnimatedStyle(() => ({ opacity: opacity.value }));
  const cardStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ scale: scale.value }],
  }));

  return (
    <Modal
      visible={visible}
      transparent
      animationType="none"
      statusBarTranslucent
      onRequestClose={onClose}
    >
      <Animated.View style={[styles.scrim, scrimStyle]}>
        <Animated.View style={[styles.card, cardStyle]}>
          <View style={[styles.badge, { backgroundColor: color, ...glow(color) }]}>
            <Flame size={46} color="white" fill="white" strokeWidth={1.5} />
          </View>

          <Text style={[styles.number, { color }]}>{streak}</Text>
          <Text style={styles.title}>{t("milestone.title", { count: streak })}</Text>
          <Text style={styles.subtitle}>{t("milestone.subtitle")}</Text>
          <Text style={styles.habit} numberOfLines={1}>
            {habitName}
          </Text>

          <Pressable
            style={[styles.button, { backgroundColor: color, ...glow(color) }]}
            onPress={onClose}
          >
            <Text style={styles.buttonText}>{t("milestone.cta")}</Text>
          </Pressable>
        </Animated.View>
      </Animated.View>
    </Modal>
  );
};

const makeStyles = (colors: ThemeColors) =>
  StyleSheet.create({
    scrim: {
      flex: 1,
      backgroundColor: "rgba(11, 18, 32, 0.55)",
      justifyContent: "center",
      alignItems: "center",
      paddingHorizontal: 32,
    },
    card: {
      width: "100%",
      maxWidth: 360,
      backgroundColor: colors.surface,
      borderRadius: 28,
      paddingVertical: 32,
      paddingHorizontal: 28,
      alignItems: "center",
      borderWidth: 1,
      borderColor: colors.border,
    },
    badge: {
      width: 88,
      height: 88,
      borderRadius: 44,
      justifyContent: "center",
      alignItems: "center",
      marginBottom: 12,
    },
    number: {
      fontSize: 56,
      fontWeight: "800",
      letterSpacing: -2,
      lineHeight: 62,
    },
    title: {
      fontSize: 22,
      fontWeight: "800",
      color: colors.textMain,
      letterSpacing: -0.4,
      textAlign: "center",
      marginTop: 2,
    },
    subtitle: {
      fontSize: 15,
      color: colors.textSecondary,
      textAlign: "center",
      lineHeight: 22,
      marginTop: 10,
      maxWidth: 280,
    },
    habit: {
      fontSize: 13,
      fontWeight: "700",
      color: mixHex(colors.textSecondary, colors.textMain, 0.3),
      marginTop: 14,
      textTransform: "uppercase",
      letterSpacing: 0.5,
    },
    button: {
      marginTop: 24,
      paddingVertical: 16,
      paddingHorizontal: 40,
      borderRadius: radius.pill,
    },
    buttonText: {
      color: "white",
      fontSize: 16,
      fontWeight: "700",
    },
  });
