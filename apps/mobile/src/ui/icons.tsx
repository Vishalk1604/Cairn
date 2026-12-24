import { Text, View } from 'react-native'

/**
 * Icons drawn from plain views. Android's font has no folder, microphone or
 * picture glyphs, and the emoji stand-ins arrive in full colour, which shouts
 * on a dark screen. Drawn, they take any colour and stay crisp at any density.
 */

export function MicIcon({ color, size = 22 }: { color: string; size?: number }) {
  const s = size / 22
  return (
    <View style={{ width: size, height: size, alignItems: 'center' }}>
      <View style={{ width: 8 * s, height: 13 * s, borderRadius: 4 * s, borderWidth: 2 * s, borderColor: color, marginTop: 1 * s }} />
      <View
        style={{
          position: 'absolute',
          top: 7 * s,
          width: 14 * s,
          height: 9 * s,
          borderBottomLeftRadius: 7 * s,
          borderBottomRightRadius: 7 * s,
          borderWidth: 2 * s,
          borderTopWidth: 0,
          borderColor: color,
        }}
      />
      <View style={{ position: 'absolute', top: 16 * s, width: 2 * s, height: 4 * s, backgroundColor: color }} />
    </View>
  )
}

export function ImageIcon({ color, size = 22 }: { color: string; size?: number }) {
  const s = size / 22
  return (
    <View style={{ width: size, height: size, justifyContent: 'center', alignItems: 'center' }}>
      <View style={{ width: 19 * s, height: 16 * s, borderRadius: 3 * s, borderWidth: 2 * s, borderColor: color, overflow: 'hidden' }}>
        <View style={{ position: 'absolute', top: 2.5 * s, right: 3 * s, width: 4 * s, height: 4 * s, borderRadius: 2 * s, backgroundColor: color }} />
        <View
          style={{
            position: 'absolute',
            bottom: -6 * s,
            left: -1 * s,
            width: 12 * s,
            height: 12 * s,
            borderWidth: 2 * s,
            borderColor: color,
            transform: [{ rotate: '45deg' }],
          }}
        />
      </View>
    </View>
  )
}

export function CameraIcon({ color, size = 22 }: { color: string; size?: number }) {
  const s = size / 22
  return (
    <View style={{ width: size, height: size, justifyContent: 'center', alignItems: 'center' }}>
      <View style={{ position: 'absolute', top: 3 * s, width: 8 * s, height: 4 * s, borderTopLeftRadius: 2 * s, borderTopRightRadius: 2 * s, backgroundColor: color }} />
      <View style={{ width: 20 * s, height: 14 * s, marginTop: 4 * s, borderRadius: 3 * s, borderWidth: 2 * s, borderColor: color, alignItems: 'center', justifyContent: 'center' }}>
        <View style={{ width: 7 * s, height: 7 * s, borderRadius: 4 * s, borderWidth: 2 * s, borderColor: color }} />
      </View>
    </View>
  )
}

export function FolderIcon({ color, size = 22 }: { color: string; size?: number }) {
  const s = size / 22
  return (
    <View style={{ width: size, height: size, justifyContent: 'center' }}>
      <View style={{ position: 'absolute', left: 1 * s, top: 3 * s, width: 9 * s, height: 5 * s, borderTopLeftRadius: 2 * s, borderTopRightRadius: 2 * s, borderWidth: 2 * s, borderBottomWidth: 0, borderColor: color }} />
      <View style={{ position: 'absolute', left: 1 * s, top: 6 * s, width: 20 * s, height: 13 * s, borderRadius: 3 * s, borderWidth: 2 * s, borderColor: color }} />
    </View>
  )
}

/** Two corners pulling apart: the shape every photo app uses for resize. */
export function ResizeIcon({ color, size = 22 }: { color: string; size?: number }) {
  const s = size / 22
  const corner = { position: 'absolute' as const, width: 7 * s, height: 7 * s, borderColor: color }
  return (
    <View style={{ width: size, height: size }}>
      <View style={{ position: 'absolute', left: 2 * s, top: 2 * s, right: 2 * s, bottom: 2 * s, borderRadius: 3 * s, borderWidth: 1.5 * s, borderColor: color, opacity: 0.45 }} />
      <View style={[corner, { left: 5 * s, top: 5 * s, borderLeftWidth: 2 * s, borderTopWidth: 2 * s }]} />
      <View style={[corner, { right: 5 * s, bottom: 5 * s, borderRightWidth: 2 * s, borderBottomWidth: 2 * s }]} />
      <View
        style={{ position: 'absolute', left: 6 * s, top: 10 * s, width: 10 * s, height: 2 * s, backgroundColor: color, transform: [{ rotate: '45deg' }] }}
      />
    </View>
  )
}

export function TrashIcon({ color, size = 22 }: { color: string; size?: number }) {
  const s = size / 22
  return (
    <View style={{ width: size, height: size, alignItems: 'center' }}>
      <View style={{ marginTop: 2 * s, width: 6 * s, height: 3 * s, borderTopLeftRadius: 2 * s, borderTopRightRadius: 2 * s, borderWidth: 2 * s, borderBottomWidth: 0, borderColor: color }} />
      <View style={{ width: 18 * s, height: 2 * s, backgroundColor: color }} />
      <View
        style={{
          width: 14 * s,
          height: 13 * s,
          marginTop: 1 * s,
          borderBottomLeftRadius: 3 * s,
          borderBottomRightRadius: 3 * s,
          borderWidth: 2 * s,
          borderTopWidth: 0,
          borderColor: color,
          flexDirection: 'row',
          justifyContent: 'center',
          gap: 3 * s,
          paddingTop: 2 * s,
        }}
      >
        <View style={{ width: 1.5 * s, height: 7 * s, backgroundColor: color }} />
        <View style={{ width: 1.5 * s, height: 7 * s, backgroundColor: color }} />
      </View>
    </View>
  )
}

export function MailIcon({ color, size = 22 }: { color: string; size?: number }) {
  const s = size / 22
  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      <View style={{ width: 20 * s, height: 15 * s, borderRadius: 3 * s, borderWidth: 2 * s, borderColor: color, overflow: 'hidden', alignItems: 'center' }}>
        <View
          style={{
            width: 13 * s,
            height: 13 * s,
            marginTop: -8 * s,
            borderWidth: 2 * s,
            borderColor: color,
            transform: [{ rotate: '45deg' }],
          }}
        />
      </View>
    </View>
  )
}

/** A push pin, leaning the way Xiaomi's does. */
export function PinIcon({ color, size = 18, filled }: { color: string; size?: number; filled?: boolean }) {
  const s = size / 18
  return (
    <View style={{ width: size, height: size, transform: [{ rotate: '35deg' }], alignItems: 'center' }}>
      <View style={{ width: 9 * s, height: 3 * s, borderRadius: 1 * s, backgroundColor: color }} />
      <View
        style={{
          width: 6 * s,
          height: 6 * s,
          borderWidth: 1.8 * s,
          borderTopWidth: 0,
          borderColor: color,
          backgroundColor: filled ? color : 'transparent',
        }}
      />
      <View style={{ width: 12 * s, height: 2 * s, borderRadius: 1 * s, backgroundColor: color }} />
      <View style={{ width: 1.8 * s, height: 5 * s, backgroundColor: color }} />
    </View>
  )
}

export function GearIcon({ color, size = 22 }: { color: string; size?: number }) {
  const s = size / 22
  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      {[0, 45, 90, 135].map((turn) => (
        <View key={turn} style={{ position: 'absolute', width: 4.5 * s, height: 20 * s, justifyContent: 'space-between', transform: [{ rotate: `${turn}deg` }] }}>
          <View style={{ height: 4 * s, borderRadius: 1 * s, backgroundColor: color }} />
          <View style={{ height: 4 * s, borderRadius: 1 * s, backgroundColor: color }} />
        </View>
      ))}
      <View style={{ width: 15 * s, height: 15 * s, borderRadius: 7.5 * s, borderWidth: 2 * s, borderColor: color }} />
      <View style={{ position: 'absolute', width: 6 * s, height: 6 * s, borderRadius: 3 * s, borderWidth: 1.8 * s, borderColor: color }} />
    </View>
  )
}

/** A mortarboard, for Classroom. */
export function ClassIcon({ color, size = 22 }: { color: string; size?: number }) {
  const s = size / 22
  return (
    <View style={{ width: size, height: size, alignItems: 'center' }}>
      <View style={{ marginTop: 2 * s, width: 20 * s, height: 10 * s, alignItems: 'center', justifyContent: 'center' }}>
        {/* Turned first and then flattened, by a view each: together in one transform they skew it. */}
        <View style={{ transform: [{ scaleY: 0.55 }] }}>
          <View style={{ width: 14 * s, height: 14 * s, borderWidth: 2 * s, borderColor: color, transform: [{ rotate: '45deg' }] }} />
        </View>
      </View>
      <View
        style={{
          width: 12 * s,
          height: 6 * s,
          marginTop: -2 * s,
          borderWidth: 2 * s,
          borderTopWidth: 0,
          borderColor: color,
          borderBottomLeftRadius: 5 * s,
          borderBottomRightRadius: 5 * s,
        }}
      />
      <View style={{ position: 'absolute', top: 7 * s, right: 2 * s, width: 1.8 * s, height: 8 * s, backgroundColor: color }} />
    </View>
  )
}

/** Two arrows chasing round: sync. */
export function SyncIcon({ color, size = 22 }: { color: string; size?: number }) {
  const s = size / 22
  const head = { position: 'absolute' as const, width: 0, height: 0, borderLeftWidth: 3.5 * s, borderRightWidth: 3.5 * s, borderBottomWidth: 5 * s, borderLeftColor: 'transparent', borderRightColor: 'transparent', borderBottomColor: color }
  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      <View style={{ width: 16 * s, height: 16 * s, borderRadius: 8 * s, borderWidth: 2 * s, borderColor: color, borderTopColor: 'transparent', borderBottomColor: 'transparent', transform: [{ rotate: '20deg' }] }} />
      <View style={[head, { top: 2 * s, right: 3.5 * s, transform: [{ rotate: '110deg' }] }]} />
      <View style={[head, { bottom: 2 * s, left: 3.5 * s, transform: [{ rotate: '-70deg' }] }]} />
    </View>
  )
}

/** Lines on a page, for Notes. */
export function NoteIcon({ color, size = 22 }: { color: string; size?: number }) {
  const s = size / 22
  const line = { height: 2 * s, borderRadius: 1 * s, backgroundColor: color }
  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      <View style={{ width: 16 * s, height: 18 * s, borderRadius: 3 * s, borderWidth: 2 * s, borderColor: color, paddingHorizontal: 2.5 * s, justifyContent: 'center', gap: 2 * s }}>
        <View style={line} />
        <View style={line} />
        <View style={[line, { width: 4 * s }]} />
      </View>
    </View>
  )
}

/** A ticked box, for Tasks. */
export function TaskIcon({ color, size = 22 }: { color: string; size?: number }) {
  const s = size / 22
  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      <View style={{ width: 18 * s, height: 18 * s, borderRadius: 4 * s, borderWidth: 2 * s, borderColor: color, alignItems: 'center', justifyContent: 'center' }}>
        <View style={{ width: 5 * s, height: 9 * s, marginTop: -2 * s, borderRightWidth: 2 * s, borderBottomWidth: 2 * s, borderColor: color, transform: [{ rotate: '45deg' }] }} />
      </View>
    </View>
  )
}

export function SearchIcon({ color, size = 22 }: { color: string; size?: number }) {
  const s = size / 22
  return (
    <View style={{ width: size, height: size }}>
      <View style={{ position: 'absolute', left: 2 * s, top: 2 * s, width: 14 * s, height: 14 * s, borderRadius: 7 * s, borderWidth: 2 * s, borderColor: color }} />
      <View style={{ position: 'absolute', left: 13 * s, top: 15.5 * s, width: 7 * s, height: 2 * s, borderRadius: 1 * s, backgroundColor: color, transform: [{ rotate: '45deg' }] }} />
    </View>
  )
}

export function BackIcon({ color, size = 22 }: { color: string; size?: number }) {
  const s = size / 22
  return (
    <View style={{ width: size, height: size, justifyContent: 'center' }}>
      <View style={{ marginLeft: 3 * s, width: 17 * s, height: 2 * s, borderRadius: 1 * s, backgroundColor: color }} />
      <View style={{ position: 'absolute', left: 4.5 * s, width: 9 * s, height: 9 * s, borderLeftWidth: 2 * s, borderBottomWidth: 2 * s, borderColor: color, transform: [{ rotate: '45deg' }] }} />
    </View>
  )
}

/** Points on to another page, or down to a list of choices. Its box is the same either way, so a column of them lines up. */
export function Chevron({ color, down }: { color: string; down?: boolean }) {
  return (
    <View style={{ width: 16, height: 16, alignItems: 'center', justifyContent: 'center' }}>
      <View style={{ width: 9, height: 9, borderRightWidth: 2, borderBottomWidth: 2, borderColor: color, transform: [{ rotate: down ? '45deg' : '-45deg' }], marginTop: down ? -5 : 0, marginLeft: down ? 0 : -5 }} />
    </View>
  )
}

/** Any character the font does have, sized and centred like the drawn ones. */
export function Glyph({ char, color, size = 22, weight = '400' }: { char: string; color: string; size?: number; weight?: '400' | '600' | '700' }) {
  return (
    <View style={{ width: size + 4, height: size + 4, alignItems: 'center', justifyContent: 'center' }}>
      <Text style={{ color, fontSize: size, lineHeight: size + 4, fontWeight: weight, includeFontPadding: false }}>{char}</Text>
    </View>
  )
}
