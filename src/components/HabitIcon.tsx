// Icono por hábito (design/tokens.reference.ts §3). En DB se guarda el nombre
// del componente de lucide; si es null o desconocido se usa "Sparkles".
import React from "react";
import {
  Apple,
  BedDouble,
  Bike,
  BookOpen,
  Brain,
  Droplet,
  Dumbbell,
  Footprints,
  Heart,
  Leaf,
  type LucideIcon,
  Moon,
  Music,
  PenLine,
  Pill,
  Sparkles,
  Sun,
} from "lucide-react-native";
import { icon as iconTokens } from "../theme/tokens";

export const HABIT_ICONS = [
  "Sparkles",
  "Droplet",
  "BookOpen",
  "Dumbbell",
  "Footprints",
  "Bike",
  "Moon",
  "Sun",
  "BedDouble",
  "Brain",
  "Leaf",
  "Apple",
  "Pill",
  "PenLine",
  "Music",
  "Heart",
] as const;

export type HabitIconName = (typeof HABIT_ICONS)[number];
export const DEFAULT_HABIT_ICON: HabitIconName = "Sparkles";

const ICONS: Record<HabitIconName, LucideIcon> = {
  Sparkles,
  Droplet,
  BookOpen,
  Dumbbell,
  Footprints,
  Bike,
  Moon,
  Sun,
  BedDouble,
  Brain,
  Leaf,
  Apple,
  Pill,
  PenLine,
  Music,
  Heart,
};

type Props = { name?: string | null; size?: number; color: string };

export function HabitIcon({ name, size = iconTokens.size.l, color }: Props) {
  const Icon = (name && ICONS[name as HabitIconName]) || ICONS[DEFAULT_HABIT_ICON];
  return (
    <Icon
      size={size}
      color={color}
      strokeWidth={iconTokens.strokeWidth}
      accessibilityElementsHidden
      importantForAccessibility="no"
    />
  );
}
