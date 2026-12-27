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
    legalLink: "Privacidad · Términos",
    title: "Progreso",
    overline: "últimos 30 días",
  },

  actions: {
    skip: "Marcar como saltado",
    unskip: 'Quitar "saltado"',
    edit: "Editar",
    delete: "Eliminar",
  },

  a11y: {
    back: "Volver",
    more: "Más opciones",
    markDone: "Marcar {{name}} como hecho",
    tile_one: "{{name}}, {{status}}, racha de {{count}} día",
    tile_other: "{{name}}, {{status}}, racha de {{count}} días",
    tileWeek: "{{name}}, {{status}}, {{done}} de {{target}} esta semana",
    markExtra: "Marcar {{name}} como hecho hoy, día extra",
    tileHint: "Abre el detalle. Mantén pulsado para más opciones.",
    moreOptions: "Más opciones",
  },

  home: {
    title: "Hoy",
    streakPillA11y_one: "Racha más larga activa: {{count}} día",
    streakPillA11y_other: "Racha más larga activa: {{count}} días",
    progressCard: {
      none: "Empieza por uno.",
      noneBody_one: "Tienes {{count}} hábito para hoy.",
      noneBody_other: "Tienes {{count}} hábitos para hoy.",
      started: "Ya has empezado.",
      onTrack: "Vas por buen camino.",
      left_one: "Te queda {{count}}.",
      left_other: "Te quedan {{count}}.",
      nextReminder: "El próximo recordatorio es a las {{time}}.",
      done: "Día completo.",
      doneBody: "Mañana, más.",
      a11y: "{{done}} de {{total}} hábitos completados hoy.",
    },
    tile: {
      days_one: "{{count}} día",
      days_other: "{{count}} días",
      week: "{{done}}/{{target}} esta semana",
      weekMet: "semana cumplida",
      skipped: "saltado",
      skippedKeeps: "la racha de {{count}} se mantiene",
      skippedToday: "saltado hoy",
    },
    empty: {
      overline: "tu primer hábito",
      title: "Empieza por uno pequeño.",
      subtitle: "Algo que puedas hacer en dos minutos. Lo demás vendrá solo.",
      ideas: "Ideas para empezar",
      idea1: "Beber un vaso de agua",
      idea2: "Leer una página",
      idea3: "Caminar 10 minutos",
      cta: "Crear mi primer hábito",
    },
    error: {
      title: "No se pudieron cargar tus hábitos",
      body: "Tus datos siguen en el teléfono. Inténtalo otra vez.",
      retry: "Reintentar",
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
    status: {
      pending: "Pendiente",
      done: "Hecho",
      skipped: "Saltado",
    },
    today: "hoy",
    currentStreak: "racha actual",
    streak_one: "día seguido",
    streak_other: "días seguidos",
    streakWeeks_one: "semana seguida",
    streakWeeks_other: "semanas seguidas",
    streakZero: "Marca hoy para empezar una racha.",
    nextMilestoneLabel: "Próximo hito: {{target}} días",
    nextMilestoneLeft_one: "falta {{count}}",
    nextMilestoneLeft_other: "faltan {{count}}",
    allMilestones: "Has superado todos los hitos.",
    bestStreak: "Mejor racha",
    total: "Total",
    last30Days: "Últimos 30 d",
    heatmapTitle: "últimas 5 semanas",
    heatmapA11y: "Últimas 5 semanas: {{done}} hechos, {{skipped}} saltados, de {{days}} días",
    weekDays: ["L", "M", "X", "J", "V", "S", "D"],
    legend: {
      done: "Hecho",
      skipped: "Saltado",
      empty: "Sin marcar",
    },
    settings: "ajustes",
    routine: "Rutina",
    reminders: "Recordatorios",
    none: "Ninguno",
    delete: "Eliminar hábito",
    configAnchor: "Después de {{anchor}}",
    freqLabel: "Frecuencia",
    freqDaily: "Diario",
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
