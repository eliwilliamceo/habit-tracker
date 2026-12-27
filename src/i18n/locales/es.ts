export const es = {
  common: {
    cancel: "Cancelar",
    delete: "Eliminar",
    ok: "OK",
    optional: "opcional",
  },

  tabs: {
    today: "Hoy",
    progress: "Progreso",
    newHabit: "Nuevo hábito",
  },

  progress: {
    title: "Progreso",
    overline: "últimos 30 días",
  },

  home: {
    greeting: {
      morning: "Buenos días",
      afternoon: "Buenas tardes",
      evening: "Buenas noches",
    },
    progress: "Hoy: {{completed}} de {{total}}",
    weekProgress: "{{done}}/{{target}} sem",
    anchor: "Después de {{anchor}}",
    hint: "💡 Toca para ver detalle · mantén presionado para eliminar",
    legalLink: "Privacidad · Términos",
    empty: {
      title: "Empieza tu primer hábito",
      subtitle: "Pequeñas acciones diarias se convierten en quien eres.",
      cta: "Crear hábito",
    },
    deleteConfirm: {
      title: "Eliminar hábito",
      message:
        '¿Seguro que quieres eliminar "{{name}}"? Se borrarán también su racha y su recordatorio.',
    },
  },

  create: {
    titleNew: "Nuevo hábito",
    titleEdit: "Editar hábito",
    namePlaceholder: "Ej. Beber 2L de agua",
    color: {
      label: "Color",
    },
    frequency: {
      label: "Frecuencia",
      daily: "Diario",
      weekly: "Veces por semana",
      perWeekHelp_one: "Cúmplelo una vez cada semana, el día que quieras.",
      perWeekHelp_other: "Cúmplelo {{count}} veces cada semana, los días que quieras.",
    },
    anchor: {
      label: "Vincular a una rutina",
      help: "Se te quedará más fácil si lo encadenas a algo que ya haces.",
      prefix: "Después de",
      placeholder: "cepillarme los dientes",
    },
    reminder: {
      label: "Recordatorios",
      multipleHelp: "Puedes elegir varias horas. Toca un chip para añadir o quitar.",
      presets: {
        morning: "Mañana · 7:00",
        noon: "Mediodía · 13:00",
        evening: "Tarde · 19:00",
        night: "Antes de dormir · 22:00",
      },
      add: "Añadir",
      hourPlaceholder: "HH",
      minutePlaceholder: "MM",
      customError: "Hora inválida (00-23 / 00-59)",
      customDup: "Ya añadiste esa hora",
      customHelp: "Hora personalizada · 24h",
    },
    saveNew: "Guardar hábito",
    saveEdit: "Guardar cambios",
    remindersDenied: {
      title: "Notificaciones no disponibles",
      body: "El hábito se guardó, pero no se pudieron activar los recordatorios. Puedes habilitarlos en Ajustes → Notificaciones.",
    },
    saveError: {
      title: "No se pudo guardar",
      body: "Algo salió mal al guardar el hábito. Inténtalo de nuevo.",
    },
    editNotFound: {
      title: "Hábito no encontrado",
      body: "Este hábito ya no existe, puede que haya sido eliminado.",
    },
  },

  detail: {
    streak_one: "día seguido",
    streak_other: "días seguidos",
    streakWeeks_one: "semana seguida",
    streakWeeks_other: "semanas seguidas",
    bestStreak: "Mejor racha",
    bestStreakUnit_one: "día",
    bestStreakUnit_other: "días",
    bestStreakWeeksUnit_one: "semana",
    bestStreakWeeksUnit_other: "semanas",
    total: "Total",
    totalUnit_one: "vez",
    totalUnit_other: "veces",
    last30Days: "Últimos 30d",
    heatmapTitle: "Últimas 5 semanas",
    weekDays: ["L", "M", "M", "J", "V", "S", "D"],
    configTitle: "Configuración",
    configAnchor: "Después de {{anchor}}",
    configReminder: "Recordatorio diario a las {{time}}",
    configRemindersMultiple: "Recordatorios diarios",
    nextMilestone_one: "Próximo hito en {{count}} día · meta {{target}}",
    nextMilestone_other: "Próximo hito en {{count}} días · meta {{target}}",
    freqLabel: "Frecuencia",
    freqDaily: "Diaria",
    freqWeekly_one: "Una vez por semana",
    freqWeekly_other: "{{count}} veces por semana",
  },

  milestone: {
    title: "¡Racha de {{count}} días!",
    subtitle: "Estás construyendo algo sólido. No rompas la cadena. 🔗",
    cta: "¡Seguir así!",
  },

  splash: {
    title: "Hábitos",
    tagline: "Pequeñas acciones, grandes cambios",
  },

  onboarding: {
    skip: "Saltar",
    next: "Siguiente",
    start: "Empezar",
    slide1: {
      title: "Construye hábitos consistentes",
      body: "Una app sencilla, basada en técnicas validadas de psicología del comportamiento.",
    },
    slide2: {
      title: "Engancha cada hábito a una rutina",
      body: "Lo que ya haces es tu mejor recordatorio. Después de cepillarte los dientes. Después del café. Pequeño ancla, cero fricción.",
    },
    slide3: {
      title: "Una racha a la vez",
      body: "Marca cada día cumplido. La cadena se construye sola y tu identidad con ella.",
    },
  },

  notif: {
    title: "⏰ ¡Hora de tu hábito!",
    body: "No olvides completar: {{name}}",
    channelName: "Recordatorios de hábitos",
    priming: {
      title: "¿Activar recordatorios?",
      body: "Te avisamos a la hora que elijas para que no se te pase ningún día. Puedes cambiarlo o desactivarlo cuando quieras.",
      enable: "Activar",
      later: "Ahora no",
    },
  },

  legal: {
    title: "Información legal",
    lastUpdated: "Última actualización: {{date}}",
    disclaimer:
      "Este texto es una plantilla inicial. Antes de publicar la app en App Store o Google Play, se recomienda revisarla con un asesor legal según la jurisdicción aplicable.",
    contact: "Contacto: {{email}}",
    privacy: {
      title: "Política de privacidad",
    },
    terms: {
      title: "Términos de uso",
    },
  },
};
