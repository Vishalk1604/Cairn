import { WIDGET_LINKS, type WidgetData, type WidgetRow } from '@cairn/ui'
import { FlexWidget, ListWidget, TextWidget, type ColorProp } from 'react-native-android-widget'
import type { Palette } from '../theme'

/** What a tap on a row's circle sends to the widget task: complete it, without opening the app. */
export const COMPLETE = 'COMPLETE'

const hex = (color: string) => color as ColorProp

const plural = (n: number, one: string) => `${n} ${n === 1 ? one : `${one}s`}`

/**
 * Tasks on the home screen, most urgent first, in the app's own colours. A
 * strip and a circle in the urgency's colour, its symbol beside the time so
 * it reads without colour, and the class's colour down the far edge for
 * coursework.
 *
 * Today shows as many whole rows as fit and counts the rest beside its title.
 * Tasks lists every one, and scrolls.
 */
export function TaskListWidget({ title, data, colors, wide, scroll }: { title: string; data: WidgetData; colors: Palette; wide: boolean; scroll?: boolean }) {
  const counts = [data.classroom ? `${data.classroom} Classroom` : '', data.mail ? `${data.mail} mail` : ''].filter(Boolean).join(' · ')
  const beside = scroll ? (data.rows.length ? String(data.rows.length + data.more) : '') : data.more ? `+${data.more} more` : ''
  return (
    <FlexWidget
      style={{ height: 'match_parent', width: 'match_parent', flexDirection: 'column', backgroundColor: hex(colors.bg), borderRadius: 22, padding: 12 }}
      accessibilityLabel={`Cairn, ${title}`}
    >
      <FlexWidget style={{ width: 'match_parent', height: 32, flexDirection: 'row', alignItems: 'center', marginBottom: 6 }}>
        <FlexWidget
          style={{ height: 'match_parent', flexDirection: 'row', alignItems: 'center', paddingLeft: 4 }}
          clickAction="OPEN_URI"
          clickActionData={{ uri: WIDGET_LINKS.tasks }}
          accessibilityLabel={beside ? `Open tasks, ${plural(data.rows.length + data.more, 'task')}` : 'Open tasks'}
        >
          <TextWidget text={title} style={{ fontSize: 17, fontWeight: '700', color: hex(colors.fg) }} />
          {beside ? <TextWidget text={beside} style={{ fontSize: 13, color: hex(colors.muted), marginLeft: 8 }} /> : null}
        </FlexWidget>
        <FlexWidget style={{ flex: 1 }} />
        {wide && counts ? (
          <TextWidget
            text={counts}
            style={{ fontSize: 12, color: hex(colors.muted), marginRight: 10 }}
            clickAction="OPEN_URI"
            clickActionData={{ uri: data.classroom ? WIDGET_LINKS.classroom : WIDGET_LINKS.inbox }}
          />
        ) : null}
        <AddButton colors={colors} />
      </FlexWidget>

      {data.empty ? (
        <TextWidget text={data.empty} style={{ fontSize: 14, color: hex(colors.muted), marginTop: 6, marginHorizontal: 4 }} maxLines={3} truncate="END" />
      ) : scroll ? (
        <FlexWidget style={{ width: 'match_parent', flex: 1 }}>
          <ListWidget style={{ width: 'match_parent', height: 'match_parent' }}>
            {data.rows.map((row) => (
              // The gap is inside the item, as a list leaves margins out of the picture it takes of each.
              <FlexWidget key={row.id} style={{ width: 'match_parent', paddingBottom: 4 }}>
                <Row row={row} colors={colors} />
              </FlexWidget>
            ))}
          </ListWidget>
        </FlexWidget>
      ) : (
        data.rows.map((row, i) => <Row key={row.id} row={row} colors={colors} gap={i < data.rows.length - 1} />)
      )}
    </FlexWidget>
  )
}

/** The one task to do next, on a single row of the home screen. */
export function NextUpWidget({ data, colors }: { data: WidgetData; colors: Palette }) {
  const row = data.rows[0]
  return (
    <FlexWidget
      style={{ height: 'match_parent', width: 'match_parent', flexDirection: 'row', alignItems: 'center', backgroundColor: hex(colors.bg), borderRadius: 22, paddingRight: 12, overflow: 'hidden' }}
      clickAction="OPEN_URI"
      clickActionData={{ uri: row ? WIDGET_LINKS.task(row.id) : WIDGET_LINKS.tasks }}
      accessibilityLabel={row ? `Next: ${row.title}, ${row.label}, ${row.when}` : 'Cairn, no open tasks'}
    >
      {row ? <Circle row={row} width={52} /> : <FlexWidget style={{ width: 18 }} />}
      <FlexWidget style={{ flex: 1, flexDirection: 'column', paddingRight: 8 }}>
        <TextWidget text={row ? row.title : 'All clear'} style={{ fontSize: 15, fontWeight: '600', color: hex(colors.fg) }} maxLines={1} truncate="END" />
        <TextWidget
          text={row ? `${cueOf(row)}${row.when}` : 'No open tasks'}
          style={{ fontSize: 12, color: hex(row?.urgency === 'overdue' ? row.color : colors.muted) }}
          maxLines={1}
          truncate="END"
        />
      </FlexWidget>
      <AddButton colors={colors} />
    </FlexWidget>
  )
}

/** A new task or a new note, in one tap. */
export function QuickAddWidget({ colors }: { colors: Palette }) {
  const button = (label: string, uri: string, primary: boolean) => (
    <FlexWidget
      style={{
        flex: 1,
        height: 'match_parent',
        alignItems: 'center',
        justifyContent: 'center',
        borderRadius: 16,
        backgroundColor: hex(primary ? colors.accent : colors.surfaceHigh),
      }}
      clickAction="OPEN_URI"
      clickActionData={{ uri }}
      accessibilityLabel={`New ${label.toLowerCase()}`}
    >
      <TextWidget text={`+ ${label}`} style={{ fontSize: 15, fontWeight: '700', color: hex(primary ? colors.onAccent : colors.fg) }} maxLines={1} />
    </FlexWidget>
  )
  return (
    <FlexWidget
      style={{ height: 'match_parent', width: 'match_parent', flexDirection: 'row', backgroundColor: hex(colors.bg), borderRadius: 22, padding: 8 }}
      accessibilityLabel="Cairn, quick add"
    >
      {button('Task', WIDGET_LINKS.capture, true)}
      <FlexWidget style={{ width: 8 }} />
      {button('Note', WIDGET_LINKS.note, false)}
    </FlexWidget>
  )
}

/** Shown when the phone's tasks could not be read, so the widget is never an empty space. */
export function ProblemWidget({ colors }: { colors: Palette }) {
  return (
    <FlexWidget
      style={{ height: 'match_parent', width: 'match_parent', alignItems: 'center', justifyContent: 'center', backgroundColor: hex(colors.bg), borderRadius: 22, padding: 12 }}
      clickAction="OPEN_APP"
      accessibilityLabel="Open Cairn"
    >
      <TextWidget text="Couldn't load your tasks. Tap to open Cairn." style={{ fontSize: 14, color: hex(colors.muted), textAlign: 'center' }} maxLines={3} truncate="END" />
    </FlexWidget>
  )
}

function AddButton({ colors }: { colors: Palette }) {
  return (
    <FlexWidget
      style={{ width: 32, height: 32, borderRadius: 16, backgroundColor: hex(colors.accent), alignItems: 'center', justifyContent: 'center' }}
      clickAction="OPEN_URI"
      clickActionData={{ uri: WIDGET_LINKS.capture }}
      accessibilityLabel="New task"
    >
      <TextWidget text="+" style={{ fontSize: 20, fontWeight: '700', color: hex(colors.onAccent) }} />
    </FlexWidget>
  )
}

/** Ticks the task off without opening the app. The whole height of the row takes the tap. */
function Circle({ row, width }: { row: WidgetRow; width: number }) {
  return (
    <FlexWidget
      style={{ width, height: 'match_parent', alignItems: 'center', justifyContent: 'center' }}
      clickAction={COMPLETE}
      clickActionData={{ id: row.id }}
      accessibilityLabel={`Complete ${row.title}`}
    >
      <FlexWidget style={{ width: 20, height: 20, borderRadius: 10, borderWidth: 2, borderColor: hex(row.color) }} />
    </FlexWidget>
  )
}

/** Late and due-soon say so in words as well; the rest only need the time. */
const cueOf = (row: WidgetRow) => (row.urgency === 'overdue' || row.urgency === 'soon' ? `${row.symbol} ${row.label} · ` : '')

function Row({ row, colors, gap }: { row: WidgetRow; colors: Palette; gap?: boolean }) {
  return (
    <FlexWidget
      style={{
        width: 'match_parent',
        height: 40,
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: hex(colors.surface),
        borderRadius: 12,
        marginBottom: gap ? 4 : 0,
        overflow: 'hidden',
      }}
      clickAction="OPEN_URI"
      clickActionData={{ uri: WIDGET_LINKS.task(row.id) }}
      accessibilityLabel={`${row.title}, ${row.label}, ${row.when}`}
    >
      <FlexWidget style={{ width: 4, height: 'match_parent', backgroundColor: hex(row.color) }} />
      <Circle row={row} width={40} />
      <FlexWidget style={{ flex: 1, flexDirection: 'column', paddingRight: 8 }}>
        <TextWidget text={row.title} style={{ fontSize: 14, fontWeight: '600', color: hex(colors.fg) }} maxLines={1} truncate="END" />
        <TextWidget
          text={`${cueOf(row)}${row.when}`}
          style={{ fontSize: 12, color: hex(row.urgency === 'overdue' ? row.color : colors.muted) }}
          maxLines={1}
          truncate="END"
        />
      </FlexWidget>
      {row.course ? <FlexWidget style={{ width: 4, height: 'match_parent', backgroundColor: hex(row.course) }} /> : null}
    </FlexWidget>
  )
}
