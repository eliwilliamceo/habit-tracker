// Tokens de diseño compartidos — consistencia visual entre pantallas.
// Estilo objetivo: fintech/mobility aireado (ref "Ride the city").
import { ViewStyle } from "react-native";

export const radius = {
  sm: 10,
  md: 14,
  lg: 18,
  xl: 24,
  pill: 999,
} as const;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 28,
  huge: 40,
} as const;

// Sombra "floating card" suave. En dark mode casi no se percibe (el borde
// sutil separa); en light mode da el aire característico de la referencia.
export const shadow: Record<"card", ViewStyle> = {
  card: {
    shadowColor: "#0B1220",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.06,
    shadowRadius: 16,
    elevation: 3,
  },
};

// Glow de color para botones primarios/acento (halo bajo el botón).
// Pásale el color del tema para que adapte a claro/oscuro.
export const glow = (color: string): ViewStyle => ({
  shadowColor: color,
  shadowOffset: { width: 0, height: 8 },
  shadowOpacity: 0.3,
  shadowRadius: 14,
  elevation: 6,
});
