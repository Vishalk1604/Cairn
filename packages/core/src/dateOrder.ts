/**
 * Whether "5/1" is the fifth of January or the first of May.
 *
 * Decided by where the person's clock is, not by their device's language:
 * plenty of phones in India or Britain are set to English (United States),
 * and the Worker, which reads dates in email, knows only the time zone.
 */

/** Where the month is written first: the US and its territories, English Canada, the Philippines, and East Asia, which leads with the year. */
const MONTH_FIRST = new Set([
  ...['New_York', 'Detroit', 'Chicago', 'Menominee', 'Denver', 'Boise', 'Phoenix', 'Los_Angeles', 'Louisville', 'Indianapolis'],
  ...['Anchorage', 'Juneau', 'Sitka', 'Metlakatla', 'Yakutat', 'Nome', 'Adak', 'Puerto_Rico', 'St_Thomas'],
  ...['Toronto', 'Vancouver', 'Edmonton', 'Winnipeg', 'Regina', 'Halifax', 'Moncton', 'St_Johns', 'Whitehorse', 'Yellowknife', 'Iqaluit'],
].map((city) => `America/${city}`))
for (const zone of [
  ...['Pacific/Honolulu', 'Pacific/Guam', 'Pacific/Saipan', 'Pacific/Pago_Pago', 'Asia/Manila'],
  ...['Asia/Tokyo', 'Asia/Seoul', 'Asia/Pyongyang', 'Asia/Shanghai', 'Asia/Urumqi', 'Asia/Taipei'],
])
  MONTH_FIRST.add(zone)

const MONTH_FIRST_REGION = /^(?:US|Canada|America\/(?:Indiana|Kentucky|North_Dakota))\//

/** Whether dates in this time zone are written day first. A zone that says nothing about place, like UTC, keeps the month first. */
export function dayFirstIn(timeZone: string | undefined): boolean {
  if (!timeZone || !timeZone.includes('/') || timeZone.startsWith('Etc/')) return false
  return !MONTH_FIRST.has(timeZone) && !MONTH_FIRST_REGION.test(timeZone)
}

/** The same, for the clock this device runs on. */
export function dayFirstHere(): boolean {
  try {
    return dayFirstIn(new Intl.DateTimeFormat().resolvedOptions().timeZone)
  } catch {
    return false
  }
}
