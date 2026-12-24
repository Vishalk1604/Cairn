import { useEffect, useRef, useState } from 'react'
import { BackHandler, Image, Linking, ScrollView, StyleSheet, Text, View } from 'react-native'
import { getWidgetInfo, requestPinWidget } from 'react-native-android-widget'
import { useToast } from '../state/toast'
import { radius, space, useColors, useScheme } from '../theme'
import { BackIcon } from '../ui/icons'
import { Tap } from '../ui/motion'
import { WIDGETS, type WidgetName } from '../widget/kinds'
import { useAppOpened } from '../widget/useWidgets'
import { WIDGET_PREVIEWS } from '../widget/previews'

const BY_HAND = [
  'Press and hold an empty part of your home screen.',
  'Tap Widgets, and find Cairn in the list.',
  'Hold the widget you want and drop it where you like.',
]

/** Every widget Cairn has, what it looks like, and a button that asks the phone to add it. */
export function WidgetsScreen({ onBack }: { onBack: () => void }) {
  const c = useColors()
  const scheme = useScheme()
  const toast = useToast()
  const [placed, setPlaced] = useState<Partial<Record<WidgetName, number>>>({})

  /** The widget the phone is asking about, and how many of it there were before. */
  const asking = useRef<{ name: WidgetName; before: number } | null>(null)

  const count = async () => {
    try {
      const now = Object.fromEntries(await Promise.all(WIDGETS.map(async ({ name }) => [name, (await getWidgetInfo(name)).length] as const))) as Record<WidgetName, number>
      setPlaced(now)
      const asked = asking.current
      asking.current = null
      // Added: go to the home screen to see it. The home screen places a new
      // widget when it is next shown, and Pixel's crashes if several are waiting.
      if (asked && now[asked.name] > asked.before) BackHandler.exitApp()
    } catch (error) {
      console.warn('Could not count the widgets', error)
    }
  }
  useEffect(() => void count(), [])
  // The phone asks in a dialog of its own; Cairn comes back to the front once it is answered.
  useAppOpened(() => void count())

  const add = async (name: WidgetName) => {
    // True means the phone is asking, not that the widget was added.
    asking.current = { name, before: placed[name] ?? 0 }
    const asked = await requestPinWidget({ widgetName: name }).catch(() => false)
    if (asked) return
    asking.current = null
    toast({ message: 'Your home screen doesn’t let apps add widgets. Add it by hand with the steps below.', tone: 'error' })
  }

  return (
    <View style={[styles.screen, { backgroundColor: c.bg }]}>
      <View style={styles.bar}>
        <Tap onPress={onBack} scaleTo={0.92} style={styles.icon} accessibilityLabel="Back">
          <BackIcon color={c.fg} />
        </Tap>
        <Text style={[styles.title, { color: c.fg }]}>Widgets</Text>
        <View style={styles.icon} />
      </View>
      <ScrollView contentContainerStyle={styles.body}>
        {WIDGETS.map(({ name, title, detail }) => {
          const preview = WIDGET_PREVIEWS[name]
          return (
            <View key={name} style={[styles.card, { backgroundColor: c.surface }]}>
              <View style={[styles.stage, { backgroundColor: c.surfaceHigh }]}>
                <View style={{ width: '100%', maxWidth: preview.width, aspectRatio: preview.width / preview.height }}>
                  <Image source={preview[scheme]} style={styles.preview} resizeMode="contain" accessible={false} />
                </View>
              </View>
              <View style={styles.foot}>
                <View style={styles.text}>
                  <Text style={[styles.name, { color: c.fg }]}>{title}</Text>
                  <Text style={[styles.detail, { color: c.muted }]}>{detail}</Text>
                  {placed[name] ? <Text style={[styles.placed, { color: c.accent }]}>✓ On your home screen</Text> : null}
                </View>
                <Tap onPress={() => void add(name)} scaleTo={0.94} haptic="medium" style={[styles.add, { backgroundColor: c.accent }]} accessibilityLabel={`Add the ${title} widget`}>
                  <Text style={{ color: c.onAccent, fontWeight: '700', fontSize: 15 }}>Add</Text>
                </Tap>
              </View>
            </View>
          )
        })}

        <View style={styles.help}>
          <Text style={[styles.helpTitle, { color: c.fg }]}>Adding one by hand</Text>
          {BY_HAND.map((step, i) => (
            <View key={step} style={styles.step}>
              <Text style={[styles.number, { color: c.accent }]}>{i + 1}</Text>
              <Text style={[styles.stepText, { color: c.muted }]}>{step}</Text>
            </View>
          ))}
          <Text style={[styles.detail, { color: c.muted }]}>Cairn not in the list? Restart the phone: some home screens only look for new widgets then.</Text>
          <Text style={[styles.helpTitle, { color: c.fg }]}>If nothing happens, or a widget stays blank</Text>
          <Text style={[styles.detail, { color: c.muted }]}>
            Some phones hold these back. In Cairn’s app settings, allow Home screen shortcuts if it is listed, allow Autostart or background activity, and set Battery to Unrestricted. Then open Cairn once.
          </Text>
          <Tap onPress={() => void Linking.openSettings()} scaleTo={0.96} style={[styles.settings, { borderColor: c.accent }]} accessibilityRole="button">
            <Text style={{ color: c.accent, fontWeight: '600' }}>Open app settings</Text>
          </Tap>
        </View>
      </ScrollView>
    </View>
  )
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  bar: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: space.sm, paddingTop: space.sm, height: 60 },
  title: { flex: 1, textAlign: 'center', fontSize: 22, fontWeight: '600' },
  icon: { width: 48, height: 48, alignItems: 'center', justifyContent: 'center', borderRadius: 24 },
  body: { padding: space.lg, gap: space.md, paddingBottom: 80 },
  card: { borderRadius: radius.card + 6, padding: space.sm, gap: space.xs },
  stage: { alignItems: 'center', justifyContent: 'center', padding: space.lg, borderRadius: radius.card },
  // Placed by its box, or its own size in pixels would stretch the card.
  preview: { position: 'absolute', width: '100%', height: '100%' },
  foot: { flexDirection: 'row', alignItems: 'center', gap: space.md, padding: space.sm },
  text: { flex: 1, gap: 2 },
  name: { fontSize: 18, fontWeight: '600' },
  detail: { fontSize: 14, lineHeight: 19 },
  placed: { fontSize: 13, fontWeight: '600', marginTop: 2 },
  add: { height: 40, borderRadius: 20, paddingHorizontal: space.xl, alignItems: 'center', justifyContent: 'center' },
  help: { padding: space.sm, gap: space.sm },
  helpTitle: { fontSize: 16, fontWeight: '600', marginTop: space.md },
  step: { flexDirection: 'row', gap: space.md },
  number: { width: 16, fontWeight: '700', fontSize: 14, lineHeight: 19 },
  stepText: { flex: 1, fontSize: 14, lineHeight: 19 },
  settings: { alignSelf: 'flex-start', borderWidth: 1, borderRadius: 18, paddingHorizontal: space.lg, paddingVertical: space.sm, marginTop: space.xs },
})
