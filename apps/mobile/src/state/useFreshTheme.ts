import { useEffect } from 'react'
import { Appearance, AppState, DeviceEventEmitter } from 'react-native'

/**
 * Leaving with Back closes Android's window but not the JavaScript behind it,
 * and React Native is not told when the phone changes theme in between: Cairn
 * would come back in the old one. So the theme is read again on each opening.
 */
export function useFreshTheme(): void {
  useEffect(() => {
    const read = () => {
      const before = Appearance.getColorScheme()
      // Following the phone is already the setting; asking for it again is what reads it afresh.
      Appearance.setColorScheme('unspecified')
      const colorScheme = Appearance.getColorScheme()
      if (colorScheme !== before) DeviceEventEmitter.emit('appearanceChanged', { colorScheme })
    }
    read()
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') read()
    })
    return () => subscription.remove()
  }, [])
}
