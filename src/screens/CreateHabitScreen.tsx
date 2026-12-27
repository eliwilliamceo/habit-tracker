import { Bell, CalendarDays, Check, Link2, Palette, Plus, X } from "lucide-react-native";
import * as Haptics from "expo-haptics";
import React, { useState } from "react";
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useTranslation } from "react-i18next";
import { useHabitStore, ReminderInput } from "../store/useHabitStore";
import { ThemeColors } from "../theme/colors";
import { useThemeColors } from "../theme/useTheme";
import { formatTime as fmtTime } from "../utils/time";
import { CreateHabitScreenProps } from "../navigation/types";
import { radius } from "../theme/tokens";
import { HABIT_PALETTE, DEFAULT_HABIT_COLOR, normalizeHabitColor } from "../theme/habitColors";

type ReminderPreset = {
  key: "morning" | "noon" | "evening" | "night";
  hour: number;
  minute: number;
};

const REMINDER_PRESETS: ReminderPreset[] = [
  { key: "morning", hour: 7, minute: 0 },
  { key: "noon", hour: 13, minute: 0 },
  { key: "evening", hour: 19, minute: 0 },
  { key: "night", hour: 22, minute: 0 },
];

const sameTime = (a: ReminderInput, b: ReminderInput) =>
  a.hour === b.hour && a.minute === b.minute;

const isPresetTime = (r: ReminderInput) =>
  REMINDER_PRESETS.some((p) => sameTime(p, r));

export default function CreateHabitScreen({ route, navigation }: CreateHabitScreenProps) {
  const colors = useThemeColors();
  const styles = React.useMemo(() => makeStyles(colors), [colors]);
  const { t } = useTranslation();

  const editingId: number | undefined = route?.params?.habitId;
  // Nombre sugerido desde las ideas del estado vacío de Hoy.
  const presetName: string = route?.params?.presetName ?? "";
  const isEditing = editingId != null;
  const editingHabit = useHabitStore((s) =>
    editingId != null ? s.habits.find((h) => h.id === editingId) : undefined,
  );

  // Pre-rellena al editar.
  const initial = React.useMemo(() => {
    if (!editingHabit) {
      return {
        name: presetName,
        anchor: "",
        color: DEFAULT_HABIT_COLOR as string,
        weeklyTarget: null as number | null,
        reminders: [] as ReminderInput[],
      };
    }
    return {
      name: editingHabit.name,
      anchor: editingHabit.anchor ?? "",
      color: normalizeHabitColor(editingHabit.color),
      weeklyTarget: editingHabit.weeklyTarget ?? null,
      reminders: editingHabit.reminders.map((r) => ({
        hour: r.hour,
        minute: r.minute,
      })),
    };
  }, [editingHabit, presetName]);

  const [name, setName] = useState(initial.name);
  const [anchor, setAnchor] = useState(initial.anchor);
  const [reminders, setReminders] = useState<ReminderInput[]>(initial.reminders);
  const [color, setColor] = useState<string>(initial.color);
  const [weeklyTarget, setWeeklyTarget] = useState<number | null>(
    initial.weeklyTarget,
  );
  const [customHour, setCustomHour] = useState("");
  const [customMinute, setCustomMinute] = useState("");

  const addHabit = useHabitStore((state) => state.addHabit);
  const updateHabit = useHabitStore((state) => state.updateHabit);

  // Si llegamos con un editingId pero el hábito ya no existe en el store
  // (p.ej. fue eliminado desde otra parte), avisamos y volvemos atrás.
  React.useEffect(() => {
    if (isEditing && editingHabit === undefined) {
      Alert.alert(
        t("create.editNotFound.title"),
        t("create.editNotFound.body"),
        [{ text: t("common.ok"), onPress: () => navigation.goBack() }],
      );
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const togglePreset = (preset: ReminderPreset) => {
    setReminders((rs) => {
      const existing = rs.find((r) => sameTime(r, preset));
      if (existing) {
        return rs.filter((r) => !sameTime(r, preset));
      }
      return [...rs, { hour: preset.hour, minute: preset.minute }];
    });
  };

  const removeReminder = (r: ReminderInput) => {
    setReminders((rs) => rs.filter((x) => !sameTime(x, r)));
  };

  const parsedCustom = (() => {
    const h = parseInt(customHour, 10);
    const m = parseInt(customMinute, 10);
    if (
      Number.isFinite(h) &&
      h >= 0 &&
      h <= 23 &&
      Number.isFinite(m) &&
      m >= 0 &&
      m <= 59
    ) {
      return { hour: h, minute: m };
    }
    return null;
  })();

  const customInvalid =
    (customHour !== "" || customMinute !== "") && !parsedCustom;

  const customDup = parsedCustom
    ? reminders.some((r) => sameTime(r, parsedCustom))
    : false;

  const canAddCustom = parsedCustom !== null && !customDup;

  const handleAddCustom = () => {
    if (!canAddCustom || !parsedCustom) return;
    setReminders((rs) => [...rs, parsedCustom]);
    setCustomHour("");
    setCustomMinute("");
    Haptics.selectionAsync();
  };

  const NAME_MAX = 60;
  const canSave = name.trim().length > 0;
  const showNameCounter = name.length > NAME_MAX * 0.67; // muestra a partir de ~40 chars
  // Nombres guardados antes del límite pueden ser más largos: no se recortan al editar
  const nameCap = Math.max(NAME_MAX, initial.name.length);
  const handleNameChange = (v: string) => {
    if (v.length <= nameCap) setName(v);
    else if (name.length < nameCap) setName(v.slice(0, nameCap));
  };

  const [saving, setSaving] = React.useState(false);
  const savingRef = React.useRef(false);

  const handleSave = async () => {
    if (!canSave || savingRef.current) return;
    savingRef.current = true;
    setSaving(true);
    const trimmedAnchor = anchor.trim();
    const anchorValue = trimmedAnchor.length > 0 ? trimmedAnchor : null;

    let result: { remindersDenied: boolean };
    try {
      if (isEditing && editingId != null) {
        result = await updateHabit(editingId, {
          name: name.trim(),
          anchor: anchorValue,
          color,
          weeklyTarget,
          reminders,
        });
      } else {
        result = await addHabit(name.trim(), {
          reminders,
          anchor: anchorValue,
          color,
          weeklyTarget,
        });
      }
    } catch {
      savingRef.current = false;
      setSaving(false);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      Alert.alert(t("create.saveError.title"), t("create.saveError.body"));
      return;
    }

    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);

    if (result.remindersDenied) {
      // El hábito se guardó, pero los recordatorios no pudieron activarse.
      // Mostramos el aviso y navegamos atrás cuando el usuario lo cierra.
      Alert.alert(
        t("create.remindersDenied.title"),
        t("create.remindersDenied.body"),
        [{ text: t("common.ok"), onPress: () => navigation.goBack() }],
      );
    } else {
      navigation.goBack();
    }
  };

  const customOnly = reminders.filter((r) => !isPresetTime(r));

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      style={styles.container}
    >
      <ScrollView
        contentContainerStyle={styles.inner}
        keyboardShouldPersistTaps="handled"
      >
        <Text style={styles.title}>
          {t(isEditing ? "create.titleEdit" : "create.titleNew")}
        </Text>

        <TextInput
          style={styles.input}
          placeholder={t("create.namePlaceholder")}
          placeholderTextColor={colors.textSecondary}
          value={name}
          onChangeText={handleNameChange}
          autoFocus={!isEditing}
        />
        {showNameCounter && (
          <Text
            style={[
              styles.nameCounter,
              name.length >= NAME_MAX && styles.nameCounterLimit,
            ]}
          >
            {name.length}/{NAME_MAX}
          </Text>
        )}

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Palette size={16} color={colors.textSecondary} />
            <Text style={styles.sectionLabel}>{t("create.color.label")}</Text>
          </View>
          <View style={styles.swatchRow}>
            {HABIT_PALETTE.map((p) => p.light).map((c) => {
              const selected = c === color;
              return (
                <TouchableOpacity
                  key={c}
                  style={[
                    styles.swatch,
                    { backgroundColor: c },
                    selected && styles.swatchSelected,
                  ]}
                  onPress={() => {
                    setColor(c);
                    Haptics.selectionAsync();
                  }}
                  activeOpacity={0.8}
                >
                  {selected && <Check size={18} color={colors.onInverse} strokeWidth={3} />}
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <CalendarDays size={16} color={colors.textSecondary} />
            <Text style={styles.sectionLabel}>
              {t("create.frequency.label")}
            </Text>
          </View>
          <View style={styles.freqToggle}>
            <TouchableOpacity
              style={[
                styles.freqOption,
                weeklyTarget === null && styles.freqOptionActive,
              ]}
              onPress={() => setWeeklyTarget(null)}
              activeOpacity={0.8}
            >
              <Text
                style={[
                  styles.freqOptionText,
                  weeklyTarget === null && styles.freqOptionTextActive,
                ]}
              >
                {t("create.frequency.daily")}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[
                styles.freqOption,
                weeklyTarget !== null && styles.freqOptionActive,
              ]}
              onPress={() => setWeeklyTarget((w) => (w === null ? 3 : w))}
              activeOpacity={0.8}
            >
              <Text
                style={[
                  styles.freqOptionText,
                  weeklyTarget !== null && styles.freqOptionTextActive,
                ]}
              >
                {t("create.frequency.weekly")}
              </Text>
            </TouchableOpacity>
          </View>
          {weeklyTarget !== null && (
            <>
              <View style={styles.freqCounts}>
                {[1, 2, 3, 4, 5, 6].map((n) => (
                  <TouchableOpacity
                    key={n}
                    style={[
                      styles.freqCount,
                      weeklyTarget === n && styles.freqCountActive,
                    ]}
                    onPress={() => {
                      setWeeklyTarget(n);
                      Haptics.selectionAsync();
                    }}
                    activeOpacity={0.8}
                  >
                    <Text
                      style={[
                        styles.freqCountText,
                        weeklyTarget === n && styles.freqCountTextActive,
                      ]}
                    >
                      {n}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
              <Text style={styles.freqHelp}>
                {t("create.frequency.perWeekHelp", { count: weeklyTarget })}
              </Text>
            </>
          )}
        </View>

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Link2 size={16} color={colors.textSecondary} />
            <Text style={styles.sectionLabel}>{t("create.anchor.label")}</Text>
            <Text style={styles.optional}>{t("common.optional")}</Text>
          </View>
          <Text style={styles.sectionHelp}>{t("create.anchor.help")}</Text>
          <View style={styles.anchorRow}>
            <Text style={styles.anchorPrefix}>{t("create.anchor.prefix")}</Text>
            <TextInput
              style={styles.anchorInput}
              placeholder={t("create.anchor.placeholder")}
              placeholderTextColor={colors.textSecondary}
              value={anchor}
              onChangeText={setAnchor}
              maxLength={60}
            />
          </View>
        </View>

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Bell size={16} color={colors.textSecondary} />
            <Text style={styles.sectionLabel}>{t("create.reminder.label")}</Text>
            <Text style={styles.optional}>{t("common.optional")}</Text>
          </View>
          <Text style={styles.sectionHelp}>
            {t("create.reminder.multipleHelp")}
          </Text>

          <View style={styles.chips}>
            {REMINDER_PRESETS.map((preset) => {
              const active = reminders.some((r) => sameTime(r, preset));
              return (
                <TouchableOpacity
                  key={preset.key}
                  style={[styles.chip, active && styles.chipActive]}
                  onPress={() => togglePreset(preset)}
                >
                  {active && (
                    <Check size={12} color={colors.onInverse} strokeWidth={3} />
                  )}
                  <Text
                    style={[styles.chipText, active && styles.chipTextActive]}
                  >
                    {t(`create.reminder.presets.${preset.key}`)}
                  </Text>
                </TouchableOpacity>
              );
            })}

            {customOnly.map((r) => (
              <TouchableOpacity
                key={`custom-${r.hour}-${r.minute}`}
                style={[styles.chip, styles.chipActive]}
                onPress={() => removeReminder(r)}
              >
                <Text style={[styles.chipText, styles.chipTextActive]}>
                  {fmtTime(r.hour, r.minute)}
                </Text>
                <X size={12} color={colors.onInverse} strokeWidth={3} />
              </TouchableOpacity>
            ))}
          </View>

          <View style={styles.customTimeRow}>
            <TextInput
              style={[styles.timeInput, customInvalid && styles.timeInputError]}
              placeholder={t("create.reminder.hourPlaceholder")}
              placeholderTextColor={colors.textSecondary}
              keyboardType="number-pad"
              maxLength={2}
              value={customHour}
              onChangeText={(txt) =>
                setCustomHour(txt.replace(/[^0-9]/g, ""))
              }
            />
            <Text style={styles.timeColon}>:</Text>
            <TextInput
              style={[styles.timeInput, customInvalid && styles.timeInputError]}
              placeholder={t("create.reminder.minutePlaceholder")}
              placeholderTextColor={colors.textSecondary}
              keyboardType="number-pad"
              maxLength={2}
              value={customMinute}
              onChangeText={(txt) =>
                setCustomMinute(txt.replace(/[^0-9]/g, ""))
              }
            />
            <TouchableOpacity
              style={[styles.addBtn, !canAddCustom && styles.addBtnDisabled]}
              onPress={handleAddCustom}
              disabled={!canAddCustom}
              activeOpacity={0.7}
            >
              <Plus size={16} color={colors.onInverse} strokeWidth={3} />
              <Text style={styles.addBtnText}>{t("create.reminder.add")}</Text>
            </TouchableOpacity>
          </View>
          <Text style={styles.customHint}>
            {customInvalid
              ? t("create.reminder.customError")
              : customDup
                ? t("create.reminder.customDup")
                : t("create.reminder.customHelp")}
          </Text>
        </View>

        <TouchableOpacity
          style={[styles.saveButton, (!canSave || saving) && styles.saveButtonDisabled]}
          onPress={handleSave}
          disabled={!canSave || saving}
          activeOpacity={0.8}
        >
          <Text style={styles.saveText}>
            {t(isEditing ? "create.saveEdit" : "create.saveNew")}
          </Text>
          <Check color={colors.onInverse} size={20} />
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const makeStyles = (colors: ThemeColors) =>
  StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.bg },
    inner: { padding: 24, paddingTop: 64, paddingBottom: 48 },
    title: {
      fontSize: 32,
      fontWeight: "800",
      color: colors.textPrimary,
      marginBottom: 30,
      letterSpacing: -0.6,
    },
    input: {
      backgroundColor: colors.surface,
      padding: 18,
      borderRadius: radius.lg,
      fontSize: 18,
      color: colors.textPrimary,
      borderWidth: 1,
      borderColor: colors.hairline,
      marginBottom: 24,
    },
    nameCounter: {
      fontSize: 11,
      color: colors.textSecondary,
      textAlign: "right",
      marginTop: -18,
      marginBottom: 18,
      marginRight: 4,
    },
    nameCounterLimit: {
      color: colors.danger,
      fontWeight: "700",
    },
    section: { marginBottom: 28 },
    sectionHeader: {
      flexDirection: "row",
      alignItems: "center",
      gap: 6,
      marginBottom: 12,
    },
    sectionLabel: {
      fontSize: 16,
      color: colors.textSecondary,
      fontWeight: "500",
    },
    optional: {
      fontSize: 12,
      color: colors.textSecondary,
      fontStyle: "italic",
      marginLeft: "auto",
    },
    sectionHelp: {
      fontSize: 13,
      color: colors.textSecondary,
      marginBottom: 10,
      lineHeight: 18,
    },
    swatchRow: {
      flexDirection: "row",
      flexWrap: "wrap",
      gap: 12,
    },
    swatch: {
      width: 42,
      height: 42,
      borderRadius: radius.md,
      justifyContent: "center",
      alignItems: "center",
    },
    swatchSelected: {
      borderWidth: 3,
      borderColor: colors.textPrimary,
    },
    freqToggle: {
      flexDirection: "row",
      gap: 8,
    },
    freqOption: {
      flex: 1,
      paddingVertical: 12,
      borderRadius: radius.md,
      borderWidth: 1,
      borderColor: colors.hairline,
      backgroundColor: colors.surface,
      alignItems: "center",
    },
    freqOptionActive: {
      backgroundColor: colors.inverse,
      borderColor: colors.inverse,
    },
    freqOptionText: {
      fontSize: 15,
      fontWeight: "600",
      color: colors.textSecondary,
    },
    freqOptionTextActive: { color: colors.onInverse },
    freqCounts: {
      flexDirection: "row",
      gap: 8,
      marginTop: 12,
    },
    freqCount: {
      flex: 1,
      aspectRatio: 1,
      borderRadius: radius.md,
      borderWidth: 1,
      borderColor: colors.hairline,
      backgroundColor: colors.surface,
      alignItems: "center",
      justifyContent: "center",
    },
    freqCountActive: {
      backgroundColor: colors.inverse,
      borderColor: colors.inverse,
    },
    freqCountText: { fontSize: 17, fontWeight: "700", color: colors.textPrimary },
    freqCountTextActive: { color: colors.onInverse },
    freqHelp: {
      fontSize: 13,
      color: colors.textSecondary,
      marginTop: 10,
      lineHeight: 18,
    },
    anchorRow: {
      flexDirection: "row",
      alignItems: "center",
      backgroundColor: colors.surface,
      borderRadius: radius.md,
      borderWidth: 1,
      borderColor: colors.hairline,
      paddingHorizontal: 14,
      paddingVertical: 4,
    },
    anchorPrefix: {
      fontSize: 15,
      color: colors.textSecondary,
      fontWeight: "600",
      marginRight: 6,
    },
    anchorInput: {
      flex: 1,
      paddingVertical: 12,
      fontSize: 16,
      color: colors.textPrimary,
    },
    chips: {
      flexDirection: "row",
      flexWrap: "wrap",
      gap: 8,
    },
    chip: {
      flexDirection: "row",
      alignItems: "center",
      gap: 6,
      paddingVertical: 10,
      paddingHorizontal: 14,
      borderRadius: radius.pill,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.hairline,
    },
    chipActive: {
      backgroundColor: colors.inverse,
      borderColor: colors.inverse,
    },
    chipText: { color: colors.textSecondary, fontWeight: "600", fontSize: 14 },
    chipTextActive: { color: colors.onInverse },
    customTimeRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: 8,
      marginTop: 14,
    },
    timeInput: {
      width: 60,
      paddingVertical: 10,
      paddingHorizontal: 12,
      borderRadius: radius.md,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.hairline,
      fontSize: 18,
      fontWeight: "600",
      color: colors.textPrimary,
      textAlign: "center",
    },
    timeInputError: {
      borderColor: colors.danger,
    },
    timeColon: { fontSize: 22, fontWeight: "700", color: colors.textPrimary },
    addBtn: {
      flexDirection: "row",
      alignItems: "center",
      gap: 4,
      backgroundColor: colors.inverse,
      paddingVertical: 10,
      paddingHorizontal: 14,
      borderRadius: radius.md,
      marginLeft: "auto",
    },
    addBtnDisabled: {
      opacity: 0.4,
    },
    addBtnText: {
      color: colors.onInverse,
      fontSize: 14,
      fontWeight: "700",
    },
    customHint: {
      fontSize: 12,
      color: colors.textSecondary,
      marginTop: 6,
      marginLeft: 2,
    },
    saveButton: {
      backgroundColor: colors.inverse,
      padding: 18,
      borderRadius: radius.pill,
      flexDirection: "row",
      justifyContent: "center",
      alignItems: "center",
      gap: 10,
      marginTop: 16,
    },
    saveButtonDisabled: {
      opacity: 0.45,
    },
    saveText: { color: colors.onInverse, fontSize: 18, fontWeight: "700" },
  });
