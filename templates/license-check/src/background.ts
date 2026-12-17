import {RECHECK_INTERVAL_MINUTES} from './license-config'
import {
  isStale,
  readVerdict,
  validate,
  writeVerdict,
  type LicenseMessage,
  type Verdict
} from './license'

const ALARM = 'license-recheck'

async function check(key?: string): Promise<Verdict | null> {
  const previous = await readVerdict()
  const next = key ?? previous?.key

  if (next === undefined) return null

  if (!next.trim()) {
    await writeVerdict(null)
    return null
  }

  const verdict = await validate(next)

  await writeVerdict(verdict)

  return verdict
}

function scheduleRecheck() {
  void chrome.alarms.create(ALARM, {
    delayInMinutes: 1,
    periodInMinutes: RECHECK_INTERVAL_MINUTES
  })
}

chrome.runtime.onInstalled.addListener(scheduleRecheck)
chrome.runtime.onStartup.addListener(async () => {
  scheduleRecheck()

  if (isStale(await readVerdict())) await check()
})

chrome.alarms.onAlarm.addListener((alarm) => {
  if (alarm.name === ALARM) void check()
})

chrome.runtime.onMessage.addListener((message: LicenseMessage, _sender, reply) => {
  if (message?.type !== 'license:check') return false

  void check(message.key).then(reply)

  return true
})
