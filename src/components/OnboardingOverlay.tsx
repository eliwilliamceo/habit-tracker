import React from "react";
import {
  Dimensions,
  FlatList,
  NativeScrollEvent,
  NativeSyntheticEvent,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  runOnJS,
} from "react-native-reanimated";
import { useTranslation } from "react-i18next";
import { ChevronRight, Link2, Flame, Target } from "lucide-react-native";
import { ThemeColors } from "../theme/colors";
import { useThemeColors } from "../theme/useTheme";
import { radius, glow } from "../theme/tokens";

const { width: SCREEN_WIDTH } = Dimensions.get("window");
const FADE_OUT_MS = 320;

type IconCmp = React.ComponentType<{
  size?: number;
  color?: string;
  strokeWidth?: number;
}>;

type Slide = {
  key: "slide1" | "slide2" | "slide3";
  Icon: IconCmp;
};

const SLIDES: Slide[] = [
  { key: "slide1", Icon: Target },
  { key: "slide2", Icon: Link2 },
  { key: "slide3", Icon: Flame },
];

type Props = {
  onFinish: () => void;
};

export const OnboardingOverlay = ({ onFinish }: Props) => {
  const colors = useThemeColors();
  const styles = React.useMemo(() => makeStyles(colors), [colors]);
  const { t } = useTranslation();

  const [index, setIndex] = React.useState(0);
  const listRef = React.useRef<FlatList<Slide>>(null);
  const opacity = useSharedValue(1);
  const overlayStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
  }));

  const isLast = index === SLIDES.length - 1;

  const dismiss = React.useCallback(() => {
    opacity.value = withTiming(0, { duration: FADE_OUT_MS }, (finished) => {
      if (finished) runOnJS(onFinish)();
    });
  }, [opacity, onFinish]);

  const handleNext = () => {
    if (isLast) {
      dismiss();
    } else {
      listRef.current?.scrollToIndex({
        index: index + 1,
        animated: true,
      });
    }
  };

  const handleScrollEnd = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const newIndex = Math.round(e.nativeEvent.contentOffset.x / SCREEN_WIDTH);
    if (newIndex !== index) setIndex(newIndex);
  };

  return (
    <Animated.View
      style={[StyleSheet.absoluteFillObject, styles.container, overlayStyle]}
    >
      <View style={styles.topBar}>
        <TouchableOpacity onPress={dismiss} hitSlop={12}>
          <Text style={styles.skipText}>{t("onboarding.skip")}</Text>
        </TouchableOpacity>
      </View>

      <FlatList
        ref={listRef}
        data={SLIDES}
        keyExtractor={(s) => s.key}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        style={styles.list}
        onMomentumScrollEnd={handleScrollEnd}
        renderItem={({ item }) => (
          <SlideCard slide={item} t={t} styles={styles} />
        )}
      />

      <View style={styles.bottomBar}>
        <View style={styles.dots}>
          {SLIDES.map((_, i) => (
            <View
              key={i}
              style={[styles.dot, i === index ? styles.dotActive : null]}
            />
          ))}
        </View>

        <TouchableOpacity
          style={styles.nextBtn}
          onPress={handleNext}
          activeOpacity={0.85}
        >
          <Text style={styles.nextText}>
            {t(isLast ? "onboarding.start" : "onboarding.next")}
          </Text>
          <ChevronRight size={20} color="white" strokeWidth={3} />
        </TouchableOpacity>
      </View>
    </Animated.View>
  );
};

const SlideCard = ({
  slide,
  t,
  styles,
}: {
  slide: Slide;
  t: (k: string) => string;
  styles: ReturnType<typeof makeStyles>;
}) => {
  const { Icon } = slide;
  return (
    <View style={styles.slide}>
      <View style={styles.heroShadow}>
        <View style={styles.heroCard}>
          {/* Círculos decorativos coral (clipados por el card) */}
          <View style={styles.circleLarge} />
          <View style={styles.circleSmall} />

          {/* Icono en badge frosteado */}
          <View style={styles.iconBadge}>
            <Icon size={38} color="white" strokeWidth={2} />
          </View>

          {/* Texto al pie de la tarjeta (estilo referencia) */}
          <View>
            <Text style={styles.heroTitle}>
              {t(`onboarding.${slide.key}.title`)}
            </Text>
            <Text style={styles.heroBody}>
              {t(`onboarding.${slide.key}.body`)}
            </Text>
          </View>
        </View>
      </View>
    </View>
  );
};

const makeStyles = (colors: ThemeColors) =>
  StyleSheet.create({
    container: {
      backgroundColor: colors.background,
      paddingTop: 60,
      paddingBottom: 40,
    },
    topBar: {
      flexDirection: "row",
      justifyContent: "flex-end",
      paddingHorizontal: 24,
      marginBottom: 8,
    },
    skipText: {
      fontSize: 15,
      color: colors.textSecondary,
      fontWeight: "600",
    },
    list: { flex: 1 },
    slide: {
      width: SCREEN_WIDTH,
      paddingHorizontal: 24,
      flex: 1,
    },
    heroShadow: {
      flex: 1,
      borderRadius: 36,
      ...glow(colors.primary),
    },
    heroCard: {
      flex: 1,
      borderRadius: 36,
      backgroundColor: colors.primary,
      padding: 32,
      justifyContent: "space-between",
      overflow: "hidden",
    },
    circleLarge: {
      position: "absolute",
      top: -64,
      right: -56,
      width: 224,
      height: 224,
      borderRadius: 112,
      backgroundColor: colors.accent,
    },
    circleSmall: {
      position: "absolute",
      top: 104,
      right: 72,
      width: 64,
      height: 64,
      borderRadius: 32,
      backgroundColor: "rgba(255,255,255,0.12)",
    },
    iconBadge: {
      width: 76,
      height: 76,
      borderRadius: 24,
      backgroundColor: "rgba(255,255,255,0.18)",
      justifyContent: "center",
      alignItems: "center",
    },
    heroTitle: {
      fontSize: 30,
      fontWeight: "800",
      color: "white",
      letterSpacing: -0.6,
      lineHeight: 36,
      marginBottom: 12,
    },
    heroBody: {
      fontSize: 16,
      color: "rgba(255,255,255,0.88)",
      lineHeight: 24,
    },
    bottomBar: {
      paddingHorizontal: 24,
      paddingTop: 24,
      gap: 24,
    },
    dots: {
      flexDirection: "row",
      justifyContent: "center",
      gap: 8,
    },
    dot: {
      width: 8,
      height: 8,
      borderRadius: 4,
      backgroundColor: colors.border,
    },
    dotActive: {
      width: 24,
      backgroundColor: colors.primary,
    },
    nextBtn: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: 8,
      backgroundColor: colors.primary,
      paddingVertical: 18,
      borderRadius: radius.pill,
      ...glow(colors.primary),
    },
    nextText: {
      color: "white",
      fontSize: 17,
      fontWeight: "700",
    },
  });
