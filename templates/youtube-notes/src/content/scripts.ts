import {SELECTORS} from '../selectors'
import {parseTime, type Line, type Message, type VideoState} from '../notes'

function videoId() {
  if (location.pathname !== '/watch') return null

  return new URLSearchParams(location.search).get('v')
}

function video() {
  return document.querySelector<HTMLVideoElement>(SELECTORS.video)
}

function transcript(): Line[] {
  const lines: Line[] = []

  for (const segment of document.querySelectorAll(SELECTORS.segment)) {
    const time = segment.querySelector(SELECTORS.segmentTime)?.textContent
    const text = segment.querySelector(SELECTORS.segmentText)?.textContent

    if (time && text?.trim()) {
      lines.push({time: parseTime(time), text: text.trim()})
    }
  }

  return lines
}

function read(): VideoState {
  const title = document.querySelector(SELECTORS.title)?.textContent?.trim()

  return {
    videoId: videoId(),
    title: title || document.title.replace(/ - YouTube$/, ''),
    time: video()?.currentTime ?? 0,
    transcript: transcript()
  }
}

function notifyPanel() {
  chrome.runtime.sendMessage({type: 'changed'} satisfies Message).catch(() => {})
}

export default function initial() {
  const onMessage = (
    message: Message,
    _sender: unknown,
    reply: (state: VideoState | boolean) => void
  ) => {
    if (message.type === 'read') reply(read())

    if (message.type === 'seek') {
      const player = video()

      if (player) player.currentTime = message.time
      reply(Boolean(player))
    }

    if (message.type === 'open-transcript') {
      const button = document.querySelector<HTMLElement>(
        SELECTORS.transcriptButton
      )

      button?.click()
      reply(Boolean(button))
    }
  }

  chrome.runtime.onMessage.addListener(onMessage)
  document.addEventListener('yt-navigate-finish', notifyPanel)

  return () => {
    chrome.runtime.onMessage.removeListener(onMessage)
    document.removeEventListener('yt-navigate-finish', notifyPanel)
  }
}
