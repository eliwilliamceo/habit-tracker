// C5 · HabitTile: estados pendiente / hecho / saltado / semana cumplida (design/02-componentes.md).
// Dos elementos accesibles hermanos: el tile (abre Detalle, pulsación larga =
// hoja de acciones) y el CheckBadge (alterna hecho). Por eso el check no va
// dentro del Pressable del tile: TalkBack no podría enfocarlo por separado.
import React from "react";
import {
  type AccessibilityActionEvent,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSequence,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import { Check, Plus } from "lucide-react-native";
import { useTranslation } from "react-i18next";
import type { CheckStatus } from "../store/useHabitStore";
import { useScheme, useThemeColors } from "../theme/useTheme";
import { icon, motion, radius } from "../theme/tokens";
import { tabularNums, textStyle } from "../theme/typography";
import { resolveHabitColor } from "../theme/habitColors";
import { HabitIcon } from "./HabitIcon";

export type HabitTileData = {
  name: string;
  icon?: string | null;
  color?: string | null;
  status: CheckStatus;
  // Racha en días (diario) o semanas (semanal).
  streak: number;
  // Solo semanales: hechos esta semana y meta.
  weekly?: { done: number; target: number };
  // "HH:MM" del recordatorio a mostrar en pendiente, o null.
  reminderTime?: string | null;
};

type Props = {
  data: HabitTileData;
  // Ancho fijo en la cuadrícula de 2 columnas; undefined = ancho completo.
  width?: number;
  // Letra grande (fontScale ≥ 1,3): tile horizontal de una columna.
  horizontal?: boolean;
  onToggleDone: () => void;
  onOpen?: () => void;
  onLongPress?: () => void;
  // Vista previa (Crear/Editar): sin interacción ni accesibilidad propia.
  preview?: boolean;
};

const CHECK_SIZE = 28;
const TOUCH = 44;

// Pinta `full` destacando la primera aparición de `num` con otro estilo.
function NumberedText({
  full,
  num,
  baseStyle,
  numStyle,
  prefix,
}: {
  full: string;
  num: string;
  baseStyle: object;
  numStyle: object;
  prefix?: string;
}) {
  const i = full.indexOf(num);
  const before = i >= 0 ? full.slice(0, i) : full;
  const after = i >= 0 ? full.slice(i + num.length) : "";
  return (
    <Text style={baseStyle}>
      {prefix}
      {before}
      {i >= 0 && <Text style={numStyle}>{num}</Text>}
      {after}
    </Text>
  );
}

export function HabitTile({ data, width, horizontal = false, onToggleDone, onOpen, onLongPress, preview = false }: Props) {
  const colors = useThemeColors();
  const scheme = useScheme();
  const { t } = useTranslation();
  const reduceMotion = useReducedMotion();

  const { status, streak, weekly } = data;
  const isDone = status === "done";
  const isSkipped = status === "skipped";
  const weekMet = !!weekly && weekly.done >= weekly.target;
  // "Semana cumplida": meta cumplida y hoy sin marcar. El + invita a un día extra.
  const isWeekMetPending = weekMet && status === "pending";

  // ── Colores por estado ────────────────────────────────────────────────
  const bg = isDone ? colors.inverse : isSkipped ? `${colors.surface}00` : isWeekMetPending ? colors.track : colors.surface;
  const borderColor = isDone
    ? colors.inverse
    : isSkipped
      ? colors.skipped
      : isWeekMetPending
        ? colors.track
        : colors.hairline;
  const crossMs = reduceMotion ? motion.fast : motion.base;

  const pressScale = useSharedValue(1);
  const tileStyle = useAnimatedStyle(() => ({
    backgroundColor: withTiming(bg, { duration: crossMs }),
    borderColor: withTiming(borderColor, { duration: crossMs }),
    transform: [{ scale: pressScale.value }],
  }));

  // Muelle del CheckBadge al cambiar de estado (no en el primer render).
  const badgeScale = useSharedValue(1);
  const firstRender = React.useRef(true);
  React.useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    if (reduceMotion) return;
    badgeScale.value = withSequence(withTiming(0.82, { duration: 60 }), withSpring(1, motion.spring));
  }, [status, reduceMotion, badgeScale]);
  const badgeStyle = useAnimatedStyle(() => ({ transform: [{ scale: badgeScale.value }] }));

  const iconColor = isDone
    ? colors.onInverse
    : isSkipped
      ? colors.textSecondary
      : resolveHabitColor(data.color, scheme);
  const nameColor = isDone ? colors.onInverse : colors.textPrimary;

  // ── Línea meta ────────────────────────────────────────────────────────
  const caption = textStyle("caption");
  const numeral = [textStyle("numeralS"), tabularNums];
  let meta: React.ReactNode;
  if (isSkipped && !weekMet) {
    meta = (
      <Text style={[textStyle("quote"), { color: colors.textSecondary }]}>
        {streak > 0 ? t("home.tile.skippedKeeps", { count: streak }) : t("home.tile.skippedToday")}
      </Text>
    );
  } else {
    const full = weekly
      ? t("home.tile.week", { done: weekly.done, target: weekly.target })
      : t("home.tile.days", { count: streak });
    const num = weekly ? `${weekly.done}/${weekly.target}` : String(streak);
    // La hora solo se ve en pendiente; con la semana cumplida ya no hace falta.
    const prefix = status === "pending" && !weekMet && data.reminderTime ? `${data.reminderTime} · ` : undefined;
    const textColor = isDone ? colors.onInverseSecondary : colors.textSecondary;
    const numColor = isDone
      ? colors.streakOnInverse
      : isSkipped
        ? colors.textSecondary
        : isWeekMetPending
          ? colors.textPrimary
          : // Racha 0 sin acento, como en Detalle y Progreso.
            !weekly && streak === 0
            ? colors.textSecondary
            : colors.streak;
    const checkColor = isWeekMetPending ? colors.textPrimary : textColor;
    meta = (
      <View style={styles.metaRow}>
        <NumberedText
          full={full}
          num={num}
          prefix={prefix}
          baseStyle={[caption, styles.metaText, { color: textColor }]}
          numStyle={[...numeral, { color: numColor }]}
        />
        {weekMet && (
          <Check
            size={12}
            color={checkColor}
            strokeWidth={2.5}
            style={styles.metaCheck}
            accessibilityElementsHidden
            importantForAccessibility="no"
          />
        )}
      </View>
    );
  }

  // ── Accesibilidad ─────────────────────────────────────────────────────
  const statusLabel = isWeekMetPending ? t("home.tile.weekMet") : t(`detail.status.${status}`);
  const tileLabel = weekly
    ? t("a11y.tileWeek", { name: data.name, status: statusLabel, done: weekly.done, target: weekly.target })
    : t("a11y.tile", { name: data.name, status: statusLabel, count: streak });
  const onAccessibilityAction = (e: AccessibilityActionEvent) => {
    if (e.nativeEvent.actionName === "activate") onOpen?.();
    if (e.nativeEvent.actionName === "longpress") onLongPress?.();
  };

  const name = (
    <Text
      style={[textStyle("bodyStrong"), { color: nameColor }]}
      numberOfLines={horizontal ? undefined : 2}
    >
      {data.name}
    </Text>
  );

  const content = horizontal ? (
    <View style={styles.hContent}>
      <HabitIcon name={data.icon} color={iconColor} />
      <View style={styles.hText}>
        {name}
        <View style={styles.metaGap}>{meta}</View>
      </View>
    </View>
  ) : (
    <View style={styles.vContent}>
      <View style={styles.topRow}>
        <HabitIcon name={data.icon} color={iconColor} />
      </View>
      <View style={styles.vText}>
        {name}
        <View style={styles.metaGap}>{meta}</View>
      </View>
    </View>
  );

  return (
    <Animated.View
      style={[
        styles.tile,
        horizontal ? styles.tileH : styles.tileV,
        width != null && { width },
        { borderWidth: isSkipped ? 1.5 : 1, borderStyle: isSkipped ? "dashed" : "solid" },
        tileStyle,
      ]}
      importantForAccessibility={preview ? "no-hide-descendants" : "auto"}
    >
      <Pressable
        style={styles.main}
        disabled={preview}
        onPress={onOpen}
        onLongPress={onLongPress}
        delayLongPress={400}
        onPressIn={() => {
          pressScale.value = withTiming(motion.pressScale, { duration: 120 });
        }}
        onPressOut={() => {
          pressScale.value = withTiming(1, { duration: 120 });
        }}
        accessibilityRole="button"
        accessibilityLabel={tileLabel}
        accessibilityHint={t("a11y.tileHint")}
        accessibilityActions={[{ name: "activate" }, { name: "longpress", label: t("a11y.moreOptions") }]}
        onAccessibilityAction={onAccessibilityAction}
      >
        {content}
      </Pressable>

      <Pressable
        onPress={onToggleDone}
        disabled={preview}
        style={[styles.badgeTouch, horizontal ? styles.badgeTouchH : styles.badgeTouchV]}
        accessibilityRole="checkbox"
        accessibilityState={{ checked: isDone }}
        accessibilityLabel={t(isWeekMetPending ? "a11y.markExtra" : "a11y.markDone", { name: data.name })}
      >
        <Animated.View style={badgeStyle}>
          {isSkipped ? (
            <Text style={[textStyle("micro"), styles.skippedLabel, { color: colors.textSecondary }]}>
              {t("home.tile.skipped").toUpperCase()}
            </Text>
          ) : isDone ? (
            <View style={[styles.check, { backgroundColor: colors.onInverse }]}>
              <Check size={16} color={colors.inverse} strokeWidth={icon.strokeWidthCheck} />
            </View>
          ) : (
            <View style={[styles.check, styles.checkEmpty, { borderColor: colors.textPrimary }]}>
              {isWeekMetPending && <Plus size={14} color={colors.textPrimary} strokeWidth={2.25} />}
            </View>
          )}
        </Animated.View>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  tile: { borderRadius: radius.xl, overflow: "hidden" },
  tileV: { minHeight: 140 },
  tileH: { minHeight: 76 },
  main: { flexGrow: 1 },
  vContent: { flexGrow: 1, padding: 16, justifyContent: "space-between" },
  topRow: { flexDirection: "row", minHeight: CHECK_SIZE, alignItems: "flex-start", marginBottom: 12 },
  vText: {},
  hContent: {
    flexGrow: 1,
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 16,
    paddingLeft: 16,
    paddingRight: 16 + TOUCH,
  },
  hText: { flex: 1, marginLeft: 12 },
  metaGap: { marginTop: 2 },
  metaRow: { flexDirection: "row", alignItems: "center", flexWrap: "wrap" },
  metaText: { flexShrink: 1 },
  metaCheck: { marginLeft: 4 },
  badgeTouch: {
    position: "absolute",
    minWidth: TOUCH,
    alignItems: "center",
    justifyContent: "center",
  },
  // El círculo de 28 queda a 16 px del borde: el área de 44 empieza 8 px antes.
  badgeTouchV: { height: TOUCH, top: 16 - (TOUCH - CHECK_SIZE) / 2, right: 16 - (TOUCH - CHECK_SIZE) / 2 },
  badgeTouchH: { right: 16 - (TOUCH - CHECK_SIZE) / 2, top: 0, bottom: 0 },
  check: {
    width: CHECK_SIZE,
    height: CHECK_SIZE,
    borderRadius: CHECK_SIZE / 2,
    alignItems: "center",
    justifyContent: "center",
  },
  checkEmpty: { borderWidth: 1.5 },
  skippedLabel: { letterSpacing: 1 },
});
