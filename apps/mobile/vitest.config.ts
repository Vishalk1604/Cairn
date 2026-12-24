import { defineConfig } from 'vitest/config'

process.env.TZ = 'America/New_York'

// Only what does not draw: the native modules a file touches are stood in for
// by the test itself, so nothing here needs a device or React Native.
export default defineConfig({
  test: {
    include: ['test/**/*.test.ts'],
  },
})
