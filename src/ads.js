import { platform, adHost, isCrazyGames } from './platform.js'

export const standalone = import.meta.env?.MODE !== 'playgama' && !isCrazyGames()
export const ads = createAds(
  (placement, signal, progress) =>
    standalone
      ? houseAd(progress, signal)
      : portalAd(adHost(), placement, signal),
  (active) => platform().advertising(active),
)

// One active placement across the lobby and all games. Only a confirmed
// completion triggers the caller's reward, even with duplicate SDK events.
export function createAds(provider, suspend = () => {}) {
  let busy = false
  return {
    async rewarded({ placement, grant, signal, progress }) {
      if (busy || signal?.aborted) return 'cancelled'
      busy = true
      const request = new AbortController()
      const cancel = () => request.abort()
      signal?.addEventListener('abort', cancel)
      const timeout = setTimeout(cancel, 120000)
      try {
        suspend(true)
        const result = await provider(placement, request.signal, progress)
        if (request.signal.aborted)
          return signal?.aborted ? 'cancelled' : 'failed'
        if (result === 'rewarded' && (await grant()) === false)
          return 'cancelled'
        return result
      } catch {
        return 'failed'
      } finally {
        clearTimeout(timeout)
        signal?.removeEventListener('abort', cancel)
        request.abort()
        busy = false
        suspend(false)
      }
    },
  }
}

export function portalAd(host, placement, signal) {
  return new Promise((resolve, reject) => {
    signal.addEventListener('abort', () => resolve('cancelled'), { once: true })
    if (host?.crazy) {
      const pending = host.crazy.ad.requestAd('rewarded', {
        adStarted() {},
        adFinished: () => resolve('rewarded'),
        adError: () => resolve('failed'),
      })
      pending?.catch(reject)
    } else if (host?.bridge?.advertisement.isRewardedSupported) {
      const { advertisement, EVENT_NAME, REWARDED_STATE: states } = host.bridge
      const event = EVENT_NAME.REWARDED_STATE_CHANGED
      let earned = false
      function change(state) {
        if (state === states.REWARDED) earned = true
        if (state === states.CLOSED) resolve(earned ? 'rewarded' : 'cancelled')
        if (state === states.FAILED) resolve('failed')
      }
      advertisement.on(event, change)
      signal.addEventListener('abort', () => advertisement.off(event, change), {
        once: true,
      })
      advertisement.showRewarded(placement)
    } else resolve('failed')
  })
}

// Standalone builds show an in-house promotion. Count visible frames only.
export function houseAd(progress, signal) {
  return new Promise((resolve) => {
    let elapsed = 0,
      last = performance.now(),
      frame
    function tick(now) {
      if (!document.hidden) elapsed += Math.min(100, now - last)
      last = now
      progress.value = elapsed / 6000
      if (elapsed >= 6000) resolve('rewarded')
      else frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    signal.addEventListener(
      'abort',
      () => {
        cancelAnimationFrame(frame)
        resolve('cancelled')
      },
      { once: true },
    )
  })
}
