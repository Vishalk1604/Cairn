/**
 * The widgets Cairn has. The names are the ones in app.json, where Android
 * reads each widget's size and description; a widget already on a home screen
 * is tied to its name, so a name here never changes.
 */
export const WIDGETS = [
  { name: 'Tasks', title: 'Tasks', detail: 'Every open task, most urgent first. Scroll through them and tick them off.' },
  { name: 'Today', title: 'Today', detail: 'What is late, due soon and due today, with new Classroom posts and mail.' },
  { name: 'NextUp', title: 'Next up', detail: 'The one task to do next, on a single row.' },
  { name: 'QuickAdd', title: 'Quick add', detail: 'Start a new task or note in one tap.' },
] as const

export type WidgetName = (typeof WIDGETS)[number]['name']
