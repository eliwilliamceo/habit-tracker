// C4 · ProgressRing: 104 × 104, trazo 8, radio 45, empieza a las 12.
// strokeDashoffset se anima en motion.slow (instantáneo con "reducir movimiento").
import React from "react";
import { StyleSheet, Text, View } from "react-native";
import Svg, { Circle } from "react-native-svg";
import Animated, {
  Easing,
  useAnimatedProps,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { useThemeColors } from "../theme/useTheme";
import { motion } from "../theme/tokens";
import { tabularNums, textStyle, type } from "../theme/typography";

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

const BASE_SIZE = 104;
const STROKE = 8;
const R = 45;
const CIRCUMFERENCE = 2 * Math.PI * R;

type Props = {
  done: number;
  total: number;
  size?: number; // 104 por defecto; 80 con letra muy grande
};

export function ProgressRing({ done, total, size = BASE_SIZE }: Props) {
  const colors = useThemeColors();
  const reduceMotion = useReducedMotion();
  const fraction = total > 0 ? Math.min(done / total, 1) : 0;
  const complete = total > 0 && done >= total;

  const progress = useSharedValue(fraction);
  React.useEffect(() => {
    progress.value = reduceMotion
      ? fraction
      : withTiming(fraction, { duration: motion.slow, easing: Easing.out(Easing.cubic) });
  }, [fraction, reduceMotion, progress]);

  const animatedProps = useAnimatedProps(() => ({
    strokeDashoffset: CIRCUMFERENCE * (1 - progress.value),
  }));

  return (
    <View style={{ width: size, height: size }} importantForAccessibility="no-hide-descendants">
      <Svg width={size} height={size} viewBox={`0 0 ${BASE_SIZE} ${BASE_SIZE}`}>
        <Circle
          cx={BASE_SIZE / 2}
          cy={BASE_SIZE / 2}
          r={R}
          stroke={colors.track}
          strokeWidth={STROKE}
          fill="none"
        />
        <AnimatedCircle
          cx={BASE_SIZE / 2}
          cy={BASE_SIZE / 2}
          r={R}
          stroke={complete ? colors.streak : colors.inverse}
          strokeWidth={STROKE}
          strokeLinecap="round"
          fill="none"
          strokeDasharray={`${CIRCUMFERENCE} ${CIRCUMFERENCE}`}
          animatedProps={animatedProps}
          transform={`rotate(-90 ${BASE_SIZE / 2} ${BASE_SIZE / 2})`}
        />
      </Svg>
      <View style={[StyleSheet.absoluteFill, styles.center]}>
        <Text
          style={[textStyle("numeralL"), tabularNums, { color: colors.textPrimary }]}
          maxFontSizeMultiplier={type.numeralL.maxScale}
        >
          {done}/{total}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  center: { alignItems: "center", justifyContent: "center" },
});
