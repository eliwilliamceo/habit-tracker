# 05 · Textos (i18n)

Estas son las claves **nuevas o cambiadas** para `src/i18n/locales/es.ts` y `en.ts`. Las que no aparecen aquí siguen como están.

**Tono:** frases cortas, en segunda persona, sin emoji y con punto final en las frases de los títulos ("Día completo."). Las mayúsculas de `overline` se aplican en código, así que aquí van en minúscula.

## Navegación
| Clave | es | en |
|---|---|---|
| `tabs.today` | Hoy | Today |
| `tabs.progress` | Progreso | Progress |
| `tabs.newHabit` (a11y del FAB) | Nuevo hábito | New habit |

## Hoy
| Clave | es | en |
|---|---|---|
| `home.title` | Hoy | Today |
| `home.streakPillA11y` | Racha más larga activa: {{count}} días | Longest active streak: {{count}} days |
| `home.progressCard.none` | Empieza por uno. | Start with one. |
| `home.progressCard.noneBody` | Tienes {{total}} hábitos para hoy. | You have {{total}} habits for today. |
| `home.progressCard.started` | Ya has empezado. | You've started. |
| `home.progressCard.onTrack` | Vas por buen camino. | You're on track. |
| `home.progressCard.left_one` / `_other` | Te queda {{count}}. / Te quedan {{count}}. | {{count}} left. |
| `home.progressCard.nextReminder` | El próximo recordatorio es a las {{time}}. | Next reminder at {{time}}. |
| `home.progressCard.done` | Día completo. | Day complete. |
| `home.progressCard.doneBody` | Mañana, más. | More tomorrow. |
| `home.progressCard.a11y` | {{done}} de {{total}} hábitos completados hoy. | {{done}} of {{total}} habits completed today. |
| `home.tile.days_one` / `_other` | {{count}} día / {{count}} días | {{count}} day / {{count}} days |
| `home.tile.week` | {{done}}/{{target}} esta semana | {{done}}/{{target}} this week |
| `home.tile.weekMet` (solo lector de pantalla) | semana cumplida | weekly goal met |
| `home.tile.skipped` | saltado | skipped |
| `home.tile.skippedKeeps` | la racha de {{count}} se mantiene | your {{count}} streak is safe |
| `home.tile.skippedToday` | saltado hoy | skipped today |
| `home.empty.overline` | tu primer hábito | your first habit |
| `home.empty.title` | Empieza por uno pequeño. | Start with a small one. |
| `home.empty.subtitle` | Algo que puedas hacer en dos minutos. Lo demás vendrá solo. | Something you can do in two minutes. The rest will follow. |
| `home.empty.ideas` | Ideas para empezar | Ideas to start |
| `home.empty.idea1` | Beber un vaso de agua | Drink a glass of water |
| `home.empty.idea2` | Leer una página | Read one page |
| `home.empty.idea3` | Caminar 10 minutos | Walk for 10 minutes |
| `home.empty.cta` | Crear mi primer hábito | Create my first habit |
| `home.error.title` | No se pudieron cargar tus hábitos | Couldn't load your habits |
| `home.error.body` | Tus datos siguen en el teléfono. Inténtalo otra vez. | Your data is still on your phone. Try again. |
| `home.error.retry` | Reintentar | Try again |
| `home.hint` | *(eliminar)* | *(remove)* |
| `home.legalLink` | *(se mueve a `progress.legalLink`)* | |

## Hoja de acciones
| Clave | es | en |
|---|---|---|
| `actions.skip` | Marcar como saltado | Mark as skipped |
| `actions.unskip` | Quitar "saltado" | Undo skip |
| `actions.edit` | Editar | Edit |
| `actions.delete` | Eliminar | Delete |

## Detalle
| Clave | es | en |
|---|---|---|
| `detail.today` | hoy | today |
| `detail.status.pending` | Pendiente | Pending |
| `detail.status.done` | Hecho | Done |
| `detail.status.skipped` | Saltado | Skipped |
| `detail.currentStreak` | racha actual | current streak |
| `detail.streakZero` | Marca hoy para empezar una racha. | Check in today to start a streak. |
| `detail.nextMilestoneLabel` | Próximo hito: {{target}} días | Next milestone: {{target}} days |
| `detail.nextMilestoneLeft` | faltan {{count}} | {{count}} to go |
| `detail.allMilestones` | Has superado todos los hitos. | You've passed every milestone. |
| `detail.settings` | ajustes | settings |
| `detail.routine` | Rutina | Routine |
| `detail.reminders` | Recordatorios | Reminders |
| `detail.none` | Ninguno | None |
| `detail.delete` | Eliminar hábito | Delete habit |
| `detail.legend.done` / `.skipped` / `.empty` | Hecho / Saltado / Sin marcar | Done / Skipped / Not marked |
| `detail.heatmapA11y` | Últimas 5 semanas: {{done}} hechos, {{skipped}} saltados, de {{days}} días | Last 5 weeks: {{done}} done, {{skipped}} skipped, out of {{days}} days |
| `detail.heatmapTitle` | últimas 5 semanas | last 5 weeks |

## Crear / Editar
| Clave | es | en |
|---|---|---|
| `create.cancel` | Cancelar | Cancel |
| `create.icon.label` | icono | icon |
| `create.namePlaceholder` | Ej. Leer 20 páginas | e.g. Read 20 pages |
| `create.reminder.custom` | Hora personalizada | Custom time |
| `create.discard.title` | ¿Descartar cambios? | Discard changes? |
| `create.discard.keep` | Seguir editando | Keep editing |
| `create.discard.confirm` | Descartar | Discard |

## Progreso (pantalla nueva)
| Clave | es | en |
|---|---|---|
| `progress.title` | Progreso | Progress |
| `progress.overline` | últimos 30 días | last 30 days |
| `progress.rate` | cumplimiento | completion |
| `progress.rateLow` | Cada día cuenta. Empieza por el más fácil. | Every day counts. Start with the easiest one. |
| `progress.rateMid` | Buen ritmo. Mantén lo que funciona. | Good pace. Keep what works. |
| `progress.rateHigh` | Constancia de verdad. | Real consistency. |
| `progress.thisWeek` | esta semana | this week |
| `progress.dayA11y` | {{day}}: {{done}} de {{total}} | {{day}}: {{done}} of {{total}} |
| `progress.activeHabits` | Hábitos activos | Active habits |
| `progress.bestStreak` | Mejor racha | Best streak |
| `progress.dayEmptyA11y` | {{day}}: sin hábitos | {{day}}: no habits |
| `progress.totalDone` | Hechos en total | Total done |
| `progress.yourHabits` | tus hábitos | your habits |
| `progress.legalLink` | Privacidad · Términos | Privacy · Terms |
| `progress.empty.title` | Aquí verás tu progreso | Your progress will show here |
| `progress.empty.body` | Crea tu primer hábito y vuelve en unos días. | Create your first habit and come back in a few days. |
| `progress.empty.cta` | Crear hábito | Create habit |

## Hito
| Clave | es | en |
|---|---|---|
| `milestone.unit` | días seguidos | days in a row |
| `milestone.subtitle` | Estás construyendo algo sólido. No rompas la cadena. | You're building something solid. Don't break the chain. |
| `milestone.a11y` | ¡Racha de {{count}} días en {{name}}! | {{count}}-day streak on {{name}}! |

## Splash y nombre
| Clave | es | en |
|---|---|---|
| `splash.title` | HabitApp | HabitApp |

## Onboarding
| Clave | es | en |
|---|---|---|
| `onboarding.step` | {{n}} de 3 | {{n}} of 3 |

Los títulos y textos de las diapositivas no cambian.

## Accesibilidad
| Clave | es | en |
|---|---|---|
| `a11y.back` | Volver | Back |
| `a11y.more` | Más opciones | More options |
| `a11y.markDone` | Marcar {{name}} como hecho | Mark {{name}} as done |
| `a11y.markExtra` | Marcar {{name}} como hecho hoy, día extra | Mark {{name}} as done today, extra day |
| `a11y.tile` (diarios) | {{name}}, {{status}}, racha de {{count}} días | {{name}}, {{status}}, {{count}}-day streak |
| `a11y.tileWeek` (semanales) | {{name}}, {{status}}, {{done}} de {{target}} esta semana | {{name}}, {{status}}, {{done}} of {{target}} this week |
| `a11y.tileHint` | Abre el detalle. Mantén pulsado para más opciones. | Opens details. Long-press for more options. |
| `a11y.moreOptions` | Más opciones | More options |
