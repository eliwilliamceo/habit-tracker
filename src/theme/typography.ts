// Tipografía "Papel × Noche": Fraunces (serif, voz editorial) + Inter (sans,
// lo funcional). En Android `fontWeight` NO elige la variante: siempre se usa
// la fontFamily exacta. Nunca se escribe un fontSize suelto en las pantallas.
import {
  Fraunces_400Regular,
  Fraunces_400Regular_Italic,
  Fraunces_500Medium,
  Fraunces_500Medium_Italic,
  Fraunces_600SemiBold,
} from "@expo-google-fonts/fraunces";
import {
  Inter_400Regular,
  Inter_500Medium,
  Inter_600SemiBold,
  Inter_700Bold,
} from "@expo-google-fonts/inter";
import type { TextStyle } from "react-native";

// Mapa para `useFonts` (se cargan antes de ocultar el splash).
export const fontAssets = {
  Fraunces_400Regular,
  Fraunces_500Medium,
  Fraunces_600SemiBold,
  Fraunces_400Regular_Italic,
  Fraunces_500Medium_Italic,
  Inter_400Regular,
  Inter_500Medium,
  Inter_600SemiBold,
  Inter_700Bold,
};

const loadedFamily = {
  serif: "Fraunces_400Regular",
  serifMedium: "Fraunces_500Medium",
  serifSemiBold: "Fraunces_600SemiBold",
  serifItalic: "Fraunces_400Regular_Italic",
  serifMediumItalic: "Fraunces_500Medium_Italic", // solo para el nombre "HabitApp"
  sans: "Inter_400Regular",
  sansMedium: "Inter_500Medium",
  sansSemiBold: "Inter_600SemiBold",
  sansBold: "Inter_700Bold",
};

export type FontFamilyKey = keyof typeof loadedFamily;

// Si las fuentes no cargan, se usan las del sistema y la app no se bloquea.
// `applyFontFallback` se llama una vez desde App antes de pintar las pantallas.
export const fontFamily: Record<FontFamilyKey, string> = { ...loadedFamily };

export const applyFontFallback = () => {
  (Object.keys(fontFamily) as FontFamilyKey[]).forEach((k) => {
    fontFamily[k] = k.startsWith("serif") ? "serif" : "sans-serif";
  });
  (Object.keys(type) as TypeKey[]).forEach((k) => {
    type[k].fontFamily = fontFamily[familyOf[k]];
  });
};

type TypeStyle = Pick<TextStyle, "fontSize" | "lineHeight" | "letterSpacing"> & {
  fontFamily: string;
  // maxFontSizeMultiplier a pasar al <Text>. undefined = sin límite.
  maxScale?: number;
};

const familyOf = {
  displayXL: "serif",
  displayL: "serifMedium",
  displayM: "serifMedium",
  title: "serifMedium",
  numeralL: "serifMedium",
  numeralM: "serif",
  numeralS: "serif",
  bodyStrong: "sansSemiBold",
  body: "sans",
  bodySmall: "sans",
  caption: "sans",
  quote: "serifItalic",
  overline: "sansSemiBold", // SIEMPRE en mayúsculas (toUpperCase en código)
  micro: "sansSemiBold",
  wordmark: "serifMediumItalic",
} as const satisfies Record<string, FontFamilyKey>;

export type TypeKey = keyof typeof familyOf;

const f = (k: TypeKey) => loadedFamily[familyOf[k]];

export const type: Record<TypeKey, TypeStyle> = {
  displayXL: { fontFamily: f("displayXL"), fontSize: 76, lineHeight: 80, letterSpacing: -3, maxScale: 1.3 }, // racha en Detalle, número del hito
  displayL: { fontFamily: f("displayL"), fontSize: 34, lineHeight: 40, letterSpacing: -0.6, maxScale: 1.6 }, // "Hoy", "Progreso", onboarding
  displayM: { fontFamily: f("displayM"), fontSize: 28, lineHeight: 34, letterSpacing: -0.5, maxScale: 1.6 }, // título de Detalle, Crear
  title: { fontFamily: f("title"), fontSize: 21, lineHeight: 26, letterSpacing: -0.3 }, // frase de la tarjeta de progreso
  numeralL: { fontFamily: f("numeralL"), fontSize: 28, lineHeight: 32, letterSpacing: -0.5, maxScale: 1.5 }, // "3/5" del anillo
  numeralM: { fontFamily: f("numeralM"), fontSize: 24, lineHeight: 28, letterSpacing: -0.3, maxScale: 1.5 }, // stats
  numeralS: { fontFamily: f("numeralS"), fontSize: 16, lineHeight: 20, letterSpacing: 0 }, // racha dentro del tile
  bodyStrong: { fontFamily: f("bodyStrong"), fontSize: 16, lineHeight: 22, letterSpacing: -0.1 }, // nombre del hábito, botones
  body: { fontFamily: f("body"), fontSize: 15, lineHeight: 22, letterSpacing: 0 },
  bodySmall: { fontFamily: f("bodySmall"), fontSize: 14, lineHeight: 20, letterSpacing: 0 },
  caption: { fontFamily: f("caption"), fontSize: 13, lineHeight: 18, letterSpacing: 0 },
  quote: { fontFamily: f("quote"), fontSize: 14, lineHeight: 20, letterSpacing: 0 }, // "después de cenar"
  overline: { fontFamily: f("overline"), fontSize: 12, lineHeight: 16, letterSpacing: 1.4 },
  micro: { fontFamily: f("micro"), fontSize: 11, lineHeight: 14, letterSpacing: 0.2 }, // etiquetas de pestaña, iniciales de día
  wordmark: { fontFamily: f("wordmark"), fontSize: 32, lineHeight: 38, letterSpacing: -0.6, maxScale: 1.3 }, // "HabitApp"
};

// Estilo listo para <Text style>: quita `maxScale` (que va en maxFontSizeMultiplier).
export const textStyle = (k: TypeKey): TextStyle => {
  const { maxScale: _maxScale, ...rest } = type[k];
  return rest;
};

// Los numerales usan tabular-nums cuando cambian en vivo.
export const tabularNums: TextStyle = { fontVariant: ["tabular-nums"] };
