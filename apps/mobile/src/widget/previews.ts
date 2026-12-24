import type { ImageSourcePropType } from 'react-native'
import type { WidgetName } from './kinds'

interface Preview {
  dark: ImageSourcePropType
  light: ImageSourcePropType
  /** The size it was drawn at, in dp. */
  width: number
  height: number
}

/** The widgets as they look with a few tasks in them. The dark ones are also what Android's widget picker shows. */
export const WIDGET_PREVIEWS: Record<WidgetName, Preview> = {
  Tasks: { dark: require('../../assets/widgets/tasks-dark.png'), light: require('../../assets/widgets/tasks-light.png'), width: 373, height: 309 },
  Today: { dark: require('../../assets/widgets/today-dark.png'), light: require('../../assets/widgets/today-light.png'), width: 277, height: 202 },
  NextUp: { dark: require('../../assets/widgets/nextup-dark.png'), light: require('../../assets/widgets/nextup-light.png'), width: 373, height: 96 },
  QuickAdd: { dark: require('../../assets/widgets/quickadd-dark.png'), light: require('../../assets/widgets/quickadd-light.png'), width: 179, height: 96 },
}
