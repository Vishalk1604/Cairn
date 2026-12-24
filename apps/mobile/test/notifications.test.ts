import { createReminder, HOUR, type Priority, type Reminder } from '@cairn/core'
import { beforeEach, describe, expect, it, vi } from 'vitest'

interface Scheduled {
  identifier: string
  content: { title: string; body: string; data: Record<string, unknown> }
  trigger: { date: number; channelId: string }
}

/** Android's alarms, as expo-notifications would keep them. */
const phone = vi.hoisted(() => ({
  permission: 'granted',
  alarms: new Map<string, unknown>(),
  refuse: new Set<string>(),
  last: null as unknown,
  listeners: new Set<(response: unknown) => void>(),
}))

vi.mock('react-native', () => ({ Platform: { OS: 'android' } }))
vi.mock('expo-notifications', () => {
  const tick = () => new Promise((resolve) => setTimeout(resolve, 0))
  return {
    SchedulableTriggerInputTypes: { DATE: 'date' },
    getPermissionsAsync: async () => ({ status: phone.permission }),
    cancelAllScheduledNotificationsAsync: async () => {
      await tick()
      phone.alarms.clear()
    },
    scheduleNotificationAsync: async (request: { identifier: string; content: { title: string } }) => {
      await tick()
      if (phone.refuse.has(request.content.title)) throw new Error('Too many alarms')
      phone.alarms.set(request.identifier, request)
    },
    getLastNotificationResponseAsync: async () => phone.last,
    addNotificationResponseReceivedListener: (listener: (response: unknown) => void) => {
      phone.listeners.add(listener)
      return { remove: () => phone.listeners.delete(listener) }
    },
  }
})

const { onNotificationOpened, scheduleNotifications, setUrgentAlerts } = await import('../src/platform/notifications')

const NOW = new Date(2026, 8, 14, 10).getTime()
const task = (title: string, hours: number, priority: Priority = 'normal'): Reminder =>
  createReminder({ title, dueAt: NOW + hours * HOUR, priority }, { userId: 'u', now: NOW, id: title })
const alarms = () => [...phone.alarms.values()] as Scheduled[]
const titles = () => alarms().map((a) => a.content.title)

beforeEach(() => {
  phone.permission = 'granted'
  phone.alarms.clear()
  phone.refuse.clear()
  phone.last = null
  phone.listeners.clear()
  setUrgentAlerts(false)
})

describe('scheduleNotifications', () => {
  it('sets an alarm for each task at its time, and replaces the ones set before', async () => {
    await scheduleNotifications([task('Lab', 1), task('Quiz', 2)], NOW, { digest: false })
    expect(alarms()).toMatchObject([
      { content: { title: 'Lab', body: 'Due now', data: { reminderId: 'Lab' } }, trigger: { date: NOW + HOUR, channelId: 'reminders' } },
      { content: { title: 'Quiz' }, trigger: { date: NOW + 2 * HOUR } },
    ])
    await scheduleNotifications([task('Quiz', 3)], NOW, { digest: false })
    expect(alarms()).toMatchObject([{ content: { title: 'Quiz' }, trigger: { date: NOW + 3 * HOUR } }])
  })

  it('leaves only the latest plan when two runs overlap', async () => {
    const first = scheduleNotifications([task('Old', 1), task('Older', 2)], NOW, { digest: false })
    const second = scheduleNotifications([task('New', 1), task('Newer', 2)], NOW, { digest: false })
    await Promise.all([first, second])
    expect(titles()).toEqual(['New', 'Newer'])
  })

  it('still sets the rest when Android refuses one, and says so', async () => {
    phone.refuse.add('Lab')
    await expect(scheduleNotifications([task('Lab', 1), task('Quiz', 2)], NOW, { digest: false })).rejects.toThrow('Too many alarms')
    expect(titles()).toEqual(['Quiz'])
    // And a failed run does not stop the next.
    phone.refuse.clear()
    await scheduleNotifications([task('Lab', 1), task('Quiz', 2)], NOW, { digest: false })
    expect(titles()).toEqual(['Lab', 'Quiz'])
  })

  it('uses the urgent channel for high-priority tasks only once it is switched on', async () => {
    const tasks = [task('Exam', 1, 'high'), task('Lab', 2)]
    await scheduleNotifications(tasks, NOW, { digest: false })
    expect(alarms().map((a) => a.trigger.channelId)).toEqual(['reminders', 'reminders'])
    setUrgentAlerts(true)
    await scheduleNotifications(tasks, NOW, { digest: false })
    expect(alarms().map((a) => a.trigger.channelId)).toEqual(['reminders-urgent', 'reminders'])
  })

  it('touches nothing without permission', async () => {
    await scheduleNotifications([task('Lab', 1)], NOW, { digest: false })
    phone.permission = 'denied'
    await scheduleNotifications([], NOW, { digest: false })
    expect(titles()).toEqual(['Lab'])
  })
})

describe('onNotificationOpened', () => {
  const response = (identifier: string, data: Record<string, unknown>, remote?: Record<string, unknown>) => ({
    notification: { request: { identifier, content: { data }, trigger: remote ? { remoteMessage: { data: remote } } : null } },
  })
  const settle = () => new Promise((resolve) => setTimeout(resolve, 0))

  it('opens the task a reminder is about, once, even when it also launched the app', async () => {
    const opened = vi.fn()
    phone.last = response('Lab@1', { reminderId: 'Lab' })
    const stop = onNotificationOpened(opened)
    await settle()
    phone.listeners.forEach((listen) => listen(phone.last))
    expect(opened.mock.calls).toEqual([[{ reminderId: 'Lab' }]])
    stop()
    expect(phone.listeners.size).toBe(0)
  })

  it('reads a push from the Worker, including one Android showed itself', async () => {
    const opened = vi.fn()
    onNotificationOpened(opened)
    await settle()
    phone.listeners.forEach((listen) => listen(response('p1', {}, { kind: 'task', id: 'r1' })))
    phone.listeners.forEach((listen) => listen(response('p2', { kind: 'today', id: '' })))
    expect(opened.mock.calls).toEqual([[{ reminderId: 'r1', kind: 'task', id: 'r1' }], [{ reminderId: undefined, kind: 'today' }]])
  })
})
