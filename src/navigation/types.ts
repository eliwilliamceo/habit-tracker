import type { CompositeScreenProps, NavigatorScreenParams } from "@react-navigation/native";
import type { StackScreenProps } from "@react-navigation/stack";
import type { BottomTabScreenProps } from "@react-navigation/bottom-tabs";

// Pestañas (TabBar C6): Hoy · [+] · Progreso. El "+" no es una pestaña:
// abre CreateHabit como modal en el stack raíz.
export type TabParamList = {
  Today: undefined;
  Progress: undefined;
};

export type RootStackParamList = {
  Tabs: NavigatorScreenParams<TabParamList> | undefined;
  CreateHabit: { habitId?: number; presetName?: string } | undefined;
  HabitDetail: { habitId: number };
  Legal: undefined;
};

type TabScreen<T extends keyof TabParamList> = CompositeScreenProps<
  BottomTabScreenProps<TabParamList, T>,
  StackScreenProps<RootStackParamList>
>;

export type HomeScreenProps = TabScreen<"Today">;
export type ProgressScreenProps = TabScreen<"Progress">;
export type CreateHabitScreenProps = StackScreenProps<RootStackParamList, "CreateHabit">;
export type HabitDetailScreenProps = StackScreenProps<RootStackParamList, "HabitDetail">;
export type LegalScreenProps = StackScreenProps<RootStackParamList, "Legal">;
