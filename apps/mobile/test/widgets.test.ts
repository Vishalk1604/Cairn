import { createRequire } from 'node:module'
import { existsSync } from 'node:fs'
import { createReminder, HOUR, type Reminder } from '@cairn/core'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import app from '../app.json'
import { WIDGETS } from '../src/widget/kinds'

interface Tree {
  type: unknown
  props: Record<string, any>
}

/** The home screen and the phone's store, as the widgets see them. */
const phone = vi.hoisted(() => ({
  placed: [] as { widgetName: string; widgetId: number; width: number; height: number }[],
  drawn: [] as { name: string; id: number; tree: any }[],
  tasks: [] as any[],
  broken: false,
}))

vi.mock('react-native', () => ({ Platform: { OS: 'android' }, useColorScheme: () => 'dark' }))
vi.mock('react-native-android-widget', () => ({
  FlexWidget: 'FlexWidget',
  TextWidget: 'TextWidget',
  ListWidget: 'ListWidget',
  // As the library does it: the drawing is not waited for.
  requestWidgetUpdate: async ({ widgetName, renderWidget }: { widgetName: string; renderWidget: (info: unknown) => Promise<any> }) => {
    for (const info of phone.placed.filter((w) => w.widgetName === widgetName)) {
      void renderWidget(info).then((tree) => phone.drawn.push({ name: widgetName, id: info.widgetId, tree }))
    }
  },
}))
vi.mock('@cairn/sync', async (original) => ({ ...(await original<object>()), currentUser: async () => null, settled: async () => {} }))
vi.mock('../src/platform/notifications', () => ({ scheduleNotifications: vi.fn(async () => {}) }))
vi.mock('../src/platform/storage', () => ({ storage: { get: async () => null, set: async () => {} } }))
vi.mock('../src/state/context', () => ({
  runningSync: () => null,
  startSync: vi.fn(),
  openLocal: async () => {
    if (phone.broken) throw new Error('unreadable')
    return {
      reminders: {
        list: async () => phone.tasks.filter((t) => t.status !== 'done'),
        get: async (id: string) => phone.tasks.find((t) => t.id === id),
        upsert: async (task: Reminder) => {
          phone.tasks = phone.tasks.map((t) => (t.id === task.id ? task : t))
        },
      },
    }
  },
}))

const { refreshWidgets, widgetTaskHandler } = await import('../src/widget/widget')

/** Every string a widget shows, in order, with components called as the library calls them. */
function texts(node: any): string[] {
  if (!node || typeof node !== 'object') return []
  if (Array.isArray(node)) return node.flatMap(texts)
  const { type, props } = node as Tree
  if (typeof type === 'function') return texts(type(props))
  return [...(type === 'TextWidget' ? [props.text as string] : []), ...texts(props.children)]
}
const shown = (name: string) => texts(phone.drawn.findLast((d) => d.name === name)?.tree.dark)

const task = (title: string, hours: number): Reminder =>
  createReminder({ title, dueAt: Date.now() + hours * HOUR }, { userId: 'u', now: Date.now() - 100 * HOUR, id: title })
const place = (widgetName: string, height = 200, width = 300) => phone.placed.push({ widgetName, widgetId: phone.placed.length + 1, width, height })

beforeEach(() => {
  phone.placed = []
  phone.drawn = []
  phone.broken = false
  phone.tasks = [task('Next week', 150), task('Late lab', -30), task('Late quiz', -26)]
})

describe('the home-screen widgets', () => {
  it('are the ones app.json gives Android, each with a preview', () => {
    const plugin = app.expo.plugins.find((p) => Array.isArray(p) && p[0] === 'react-native-android-widget') as unknown as [string, { widgets: { name: string; previewImage: string }[] }]
    expect(plugin[1].widgets.map((w) => w.name)).toEqual(WIDGETS.map((w) => w.name))
    for (const w of plugin[1].widgets) expect(existsSync(new URL(`../${w.previewImage}`, import.meta.url)), w.previewImage).toBe(true)
  })

  it('are all drawn by the time a refresh is over', async () => {
    for (const { name } of WIDGETS) place(name)
    await refreshWidgets()
    expect(phone.drawn.map((d) => d.name).sort()).toEqual(WIDGETS.map((w) => w.name).sort())
  })

  it('show every open task in Tasks, only what is due in Today, and one in Next up', async () => {
    for (const { name } of WIDGETS) place(name)
    await refreshWidgets()
    expect(shown('Tasks')).toEqual(expect.arrayContaining(['Late lab', 'Late quiz', 'Next week']))
    expect(shown('Today')).toEqual(expect.arrayContaining(['Late lab', 'Late quiz']))
    expect(shown('Today')).not.toContain('Next week')
    expect(shown('NextUp')).toContain('Late lab')
    expect(shown('NextUp')).not.toContain('Late quiz')
    expect(shown('QuickAdd')).toEqual(['+ Task', '+ Note'])
  })

  it('count what does not fit instead of cutting a row in half', async () => {
    place('Today', 110)
    await refreshWidgets()
    expect(shown('Today')).toContain('+1 more')
    expect(shown('Today')).not.toContain('Late quiz')
  })

  it('say so when the tasks cannot be read, rather than staying blank', async () => {
    phone.broken = true
    vi.spyOn(console, 'error').mockImplementationOnce(() => {})
    place('Tasks')
    await refreshWidgets()
    expect(shown('Tasks')).toEqual(["Couldn't load your tasks. Tap to open Cairn."])
  })

  it('tick a task off on every widget at once', async () => {
    for (const { name } of WIDGETS) place(name)
    await widgetTaskHandler({
      widgetInfo: phone.placed[0] as never,
      widgetAction: 'WIDGET_CLICK',
      clickAction: 'COMPLETE',
      clickActionData: { id: 'Late lab' },
      renderWidget: () => {},
    })
    expect(phone.tasks.find((t) => t.id === 'Late lab').status).toBe('done')
    for (const name of ['Tasks', 'Today', 'NextUp']) {
      expect(shown(name)).not.toContain('Late lab')
      expect(shown(name)).toContain('Late quiz')
    }
  })
})

describe('the loading card', () => {
  it('takes the place of the library\'s transparent one', () => {
    const { useLoadingLayout } = createRequire(import.meta.url)('../plugins/withWidgetLoadingLayout.js')
    expect(useLoadingLayout('<appwidget-provider android:initialLayout="@layout/rn_widget" />')).toContain('"@layout/cairn_widget_loading"')
    expect(() => useLoadingLayout('<appwidget-provider />')).toThrow()
  })
})
