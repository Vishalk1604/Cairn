import { completeReminder, type InboxRecord, type SenderRule } from '@cairn/core'
import { currentUser, settled } from '@cairn/sync'
import { COURSE_COLORS_KEY, INBOX_CACHE_KEYS, SENDERS_KEY, widgetData, widgetRowsFor, type CourseColorOverrides, type WidgetData } from '@cairn/ui'
import type { JSX } from 'react'
import { requestWidgetUpdate, type WidgetInfo, type WidgetRepresentation, type WidgetTaskHandler } from 'react-native-android-widget'
import { scheduleNotifications } from '../platform/notifications'
import { storage } from '../platform/storage'
import { openLocal, runningSync, startSync, type LocalStore } from '../state/context'
import { palettes, type Palette } from '../theme'
import { WIDGETS, type WidgetName } from './kinds'
import { COMPLETE, NextUpWidget, ProblemWidget, QuickAddWidget, TaskListWidget } from './views'

/**
 * The home-screen widgets' side of things. Everything they show comes from
 * the phone's own store and what the app last cached — never a read from
 * the cloud — so drawing them is instant and costs nothing.
 *
 * They are drawn again when tasks change in the app, when the app is opened or goes
 * to the background, every half hour by Android, and when a push from Cairn's
 * Worker arrives (see pushTask.ts).
 */

/** Posts and mail announced by push since the app last looked, until it next does. */
export const PUSHED_KEY = 'cairn.widget.pushed'

async function json<T>(key: string, fallback: T): Promise<T> {
  try {
    const raw = await storage.get(key)
    return raw ? (JSON.parse(raw) as T) : fallback
  } catch {
    return fallback
  }
}

/** The Tasks widget scrolls, but each row is a picture kept on the phone, so it stops somewhere. */
const MOST_ROWS = 30

async function snapshot(name: WidgetName, height: number, now: number): Promise<{ dark: WidgetData; light: WidgetData }> {
  const store = await openLocal()
  const [reminders, records, seenAt, seenClassroomAt, senders, courseColors, pushed] = await Promise.all([
    store.reminders.list({ status: ['pending', 'snoozed'] }),
    json<InboxRecord[]>(INBOX_CACHE_KEYS.records, []),
    json<number>(INBOX_CACHE_KEYS.seenAt, 0),
    json<number>(INBOX_CACHE_KEYS.seenClassroomAt, 0),
    json<Record<string, SenderRule>>(SENDERS_KEY, {}),
    json<CourseColorOverrides>(COURSE_COLORS_KEY, {}),
    json<{ classroom: number; mail: number }>(PUSHED_KEY, { classroom: 0, mail: 0 }),
  ])
  const all = name !== 'Today'
  const limit = name === 'Tasks' ? MOST_ROWS : name === 'NextUp' ? 1 : widgetRowsFor(height)
  const make = (scheme: 'dark' | 'light') => {
    const data = widgetData(reminders, now, { limit, all, inbox: { records, seenAt, seenClassroomAt, senders }, courseColors, scheme })
    return { ...data, classroom: data.classroom + pushed.classroom, mail: data.mail + pushed.mail }
  }
  return { dark: make('dark'), light: make('light') }
}

type Placed = Pick<WidgetInfo, 'widgetName' | 'height' | 'width'>

const both = (draw: (colors: Palette, scheme: 'dark' | 'light') => JSX.Element): WidgetRepresentation => ({
  light: draw(palettes.light, 'light'),
  dark: draw(palettes.dark, 'dark'),
})

async function render(info: Placed): Promise<WidgetRepresentation> {
  const name = info.widgetName as WidgetName
  if (name === 'QuickAdd') return both((colors) => <QuickAddWidget colors={colors} />)
  try {
    const data = await snapshot(name, info.height, Date.now())
    if (name === 'NextUp') return both((colors, scheme) => <NextUpWidget data={data[scheme]} colors={colors} />)
    // Wide enough for the counts beside the title: about four cells.
    const wide = info.width >= 250
    const scroll = name === 'Tasks'
    return both((colors, scheme) => <TaskListWidget title={scroll ? 'Tasks' : 'Today'} data={data[scheme]} colors={colors} wide={wide && !scroll} scroll={scroll} />)
  } catch (error) {
    console.error('Could not read the tasks for a widget', error)
    return both((colors) => <ProblemWidget colors={colors} />)
  }
}

/** Draws every Cairn widget on the home screen again. Cheap, and safe to call often. */
export async function refreshWidgets(): Promise<void> {
  const drawn: Promise<unknown>[] = []
  await Promise.all(
    WIDGETS.map(async ({ name }) => {
      try {
        await requestWidgetUpdate({
          widgetName: name,
          renderWidget: (info) => {
            const drawing = render(info)
            drawn.push(drawing)
            return drawing
          },
        })
      } catch (error) {
        // A build without the widget (web, Expo Go) has nothing to update.
        console.warn('Could not draw the widget', error)
      }
    }),
  )
  // requestWidgetUpdate does not wait for the drawing itself, and Android may stop a background task as soon as it says it is done.
  await Promise.all(drawn)
  await new Promise((resolve) => setTimeout(resolve, 0))
}

/** The app has caught up with the inbox, so counts from push are already in its cache. */
export async function clearPushedCounts(): Promise<void> {
  await storage.set(PUSHED_KEY, JSON.stringify({ classroom: 0, mail: 0 }))
}

const withTimeout = <T,>(work: Promise<T>, ms: number) =>
  Promise.race([work, new Promise<void>((resolve) => setTimeout(resolve, ms))])

/**
 * Ticks a task off from the widget, without opening the app: the same
 * change, through the same store, as the circle in the Tasks tab. When the
 * app is not running to send it up, a short sync does, and if there is no
 * network it goes the next time the app syncs. Gives back that second half,
 * to run once the widget shows the tick.
 */
async function complete(id: string): Promise<() => Promise<void>> {
  const store = await openLocal()
  const task = await store.reminders.get(id)
  if (!task || task.deletedAt !== undefined || task.status === 'done') return async () => {}
  const now = Date.now()
  await store.reminders.upsert(completeReminder(task, now))
  return () => send(store, now)
}

async function send(store: LocalStore, now: number): Promise<void> {
  const active = await store.reminders.list({ status: ['pending', 'snoozed'] })
  const user = await currentUser().catch(() => null)
  // Its alert goes with it; signed in, the morning digest comes by push.
  void scheduleNotifications(active, now, { digest: !user })
  if (!user || runningSync()) return
  const sync = await startSync(store, user.uid)
  try {
    await withTimeout(
      sync.ready
        // replicate() sends what is newer once the server has answered; give it a moment to hand that over.
        .then(() => new Promise((resolve) => setTimeout(resolve, 300)))
        .then(() => settled()),
      15_000,
    )
  } finally {
    sync.stop()
  }
}

export const widgetTaskHandler: WidgetTaskHandler = async ({ widgetInfo, widgetAction, clickAction, clickActionData, renderWidget }) => {
  if (widgetAction === 'WIDGET_DELETED') return
  if (widgetAction === 'WIDGET_CLICK' && clickAction === COMPLETE && typeof clickActionData?.id === 'string') {
    // The tick shows at once, on every widget; sending it up can take a while.
    const sendUp = await complete(clickActionData.id)
    await refreshWidgets()
    return sendUp()
  }
  renderWidget(await render(widgetInfo))
}
