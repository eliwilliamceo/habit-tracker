import type { StackScreenProps } from "@react-navigation/stack";

export type RootStackParamList = {
  Home: undefined;
  CreateHabit: { habitId?: number } | undefined;
  HabitDetail: { habitId: number };
  Legal: undefined;
};

export type HomeScreenProps = StackScreenProps<RootStackParamList, "Home">;
export type CreateHabitScreenProps = StackScreenProps<RootStackParamList, "CreateHabit">;
export type HabitDetailScreenProps = StackScreenProps<RootStackParamList, "HabitDetail">;
export type LegalScreenProps = StackScreenProps<RootStackParamList, "Legal">;
