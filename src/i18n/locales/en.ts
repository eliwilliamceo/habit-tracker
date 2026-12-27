export const en = {
  common: {
    cancel: "Cancel",
    delete: "Delete",
    ok: "OK",
    optional: "optional",
  },

  tabs: {
    today: "Today",
    progress: "Progress",
    newHabit: "New habit",
  },

  progress: {
    legalLink: "Privacy · Terms",
    title: "Progress",
    overline: "last 30 days",
  },

  actions: {
    skip: "Mark as skipped",
    unskip: "Undo skip",
    edit: "Edit",
    delete: "Delete",
  },

  a11y: {
    back: "Back",
    more: "More options",
    markDone: "Mark {{name}} as done",
    tile_one: "{{name}}, {{status}}, {{count}}-day streak",
    tile_other: "{{name}}, {{status}}, {{count}}-day streak",
    tileWeek: "{{name}}, {{status}}, {{done}} of {{target}} this week",
    markExtra: "Mark {{name}} as done today, extra day",
    tileHint: "Opens details. Long-press for more options.",
    moreOptions: "More options",
  },

  home: {
    title: "Today",
    streakPillA11y_one: "Longest active streak: {{count}} day",
    streakPillA11y_other: "Longest active streak: {{count}} days",
    progressCard: {
      none: "Start with one.",
      noneBody_one: "You have {{count}} habit for today.",
      noneBody_other: "You have {{count}} habits for today.",
      started: "You've started.",
      onTrack: "You're on track.",
      left_one: "{{count}} left.",
      left_other: "{{count}} left.",
      nextReminder: "Next reminder at {{time}}.",
      done: "Day complete.",
      doneBody: "More tomorrow.",
      a11y: "{{done}} of {{total}} habits completed today.",
    },
    tile: {
      days_one: "{{count}} day",
      days_other: "{{count}} days",
      week: "{{done}}/{{target}} this week",
      weekMet: "weekly goal met",
      skipped: "skipped",
      skippedKeeps: "your {{count}} streak is safe",
      skippedToday: "skipped today",
    },
    empty: {
      overline: "your first habit",
      title: "Start with a small one.",
      subtitle: "Something you can do in two minutes. The rest will follow.",
      ideas: "Ideas to start",
      idea1: "Drink a glass of water",
      idea2: "Read one page",
      idea3: "Walk for 10 minutes",
      cta: "Create my first habit",
    },
    error: {
      title: "Couldn't load your habits",
      body: "Your data is still on your phone. Try again.",
      retry: "Try again",
    },
    deleteConfirm: {
      title: "Delete habit",
      message:
        'Are you sure you want to delete "{{name}}"? Its streak and reminder will also be removed.',
    },
  },

  create: {
    titleNew: "New habit",
    titleEdit: "Edit habit",
    namePlaceholder: "e.g. Drink 2L of water",
    color: {
      label: "Color",
    },
    frequency: {
      label: "Frequency",
      daily: "Daily",
      weekly: "Times per week",
      perWeekHelp_one: "Complete it once each week, on any day you like.",
      perWeekHelp_other: "Complete it {{count}} times each week, on any days you like.",
    },
    anchor: {
      label: "Link to an existing routine",
      help: "It's easier to stick if you chain it to something you already do.",
      prefix: "After",
      placeholder: "brushing my teeth",
    },
    reminder: {
      label: "Reminders",
      multipleHelp: "You can pick several times. Tap a chip to add or remove.",
      presets: {
        morning: "Morning · 7:00",
        noon: "Noon · 13:00",
        evening: "Evening · 19:00",
        night: "Before bed · 22:00",
      },
      add: "Add",
      hourPlaceholder: "HH",
      minutePlaceholder: "MM",
      customError: "Invalid time (00-23 / 00-59)",
      customDup: "You already added that time",
      customHelp: "Custom time · 24h",
    },
    saveNew: "Save habit",
    saveEdit: "Save changes",
    remindersDenied: {
      title: "Notifications unavailable",
      body: "Your habit was saved, but reminders could not be enabled. You can turn them on in Settings → Notifications.",
    },
    saveError: {
      title: "Could not save",
      body: "Something went wrong while saving your habit. Please try again.",
    },
    editNotFound: {
      title: "Habit not found",
      body: "This habit no longer exists, it may have been deleted.",
    },
  },

  detail: {
    status: {
      pending: "Pending",
      done: "Done",
      skipped: "Skipped",
    },
    today: "today",
    currentStreak: "current streak",
    streak_one: "day in a row",
    streak_other: "days in a row",
    streakWeeks_one: "week in a row",
    streakWeeks_other: "weeks in a row",
    streakZero: "Check in today to start a streak.",
    nextMilestoneLabel: "Next milestone: {{target}} days",
    nextMilestoneLeft_one: "{{count}} to go",
    nextMilestoneLeft_other: "{{count}} to go",
    allMilestones: "You've passed every milestone.",
    bestStreak: "Best streak",
    total: "Total",
    last30Days: "Last 30 d",
    heatmapTitle: "last 5 weeks",
    heatmapA11y: "Last 5 weeks: {{done}} done, {{skipped}} skipped, out of {{days}} days",
    weekDays: ["M", "T", "W", "T", "F", "S", "S"],
    legend: {
      done: "Done",
      skipped: "Skipped",
      empty: "Not marked",
    },
    settings: "settings",
    routine: "Routine",
    reminders: "Reminders",
    none: "None",
    delete: "Delete habit",
    configAnchor: "After {{anchor}}",
    freqLabel: "Frequency",
    freqDaily: "Daily",
    freqWeekly_one: "Once per week",
    freqWeekly_other: "{{count}} times per week",
  },

  milestone: {
    title: "{{count}}-day streak!",
    subtitle: "You're building something solid. Don't break the chain. 🔗",
    cta: "Keep it up!",
  },

  splash: {
    title: "Habits",
    tagline: "Small actions, big changes",
  },

  onboarding: {
    skip: "Skip",
    next: "Next",
    start: "Get started",
    slide1: {
      title: "Build consistent habits",
      body: "A simple app, grounded in proven behavioral psychology techniques.",
    },
    slide2: {
      title: "Anchor each habit to a routine",
      body: "What you already do is your best reminder. After brushing your teeth. After your coffee. Small anchor, zero friction.",
    },
    slide3: {
      title: "One streak at a time",
      body: "Mark each day you show up. The chain builds itself, and your identity with it.",
    },
  },

  notif: {
    title: "⏰ Time for your habit!",
    body: "Don't forget: {{name}}",
    channelName: "Habit reminders",
    priming: {
      title: "Enable reminders?",
      body: "We'll nudge you at the time you choose so you never miss a day. You can change or turn it off anytime.",
      enable: "Enable",
      later: "Not now",
    },
  },

  legal: {
    title: "Legal information",
    lastUpdated: "Last updated: {{date}}",
    disclaimer:
      "This is a starting template. Before publishing this app on the App Store or Google Play, review it with a legal advisor for your specific jurisdiction.",
    contact: "Contact: {{email}}",
    privacy: {
      title: "Privacy policy",
    },
    terms: {
      title: "Terms of use",
    },
  },
};
