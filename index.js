const SDK_URL = "%SDK_CDN_URL%"

let loading = null
let attempts = 0
const load = () =>
  (loading ??= import(
    /* webpackIgnore: true */ /* @vite-ignore */ attempts++
      ? `${SDK_URL}${SDK_URL.includes("?") ? "&" : "?"}retry=${attempts}`
      : SDK_URL
  ).catch((error) => {
    loading = null
    throw error
  }))

export function createClient(options) {
  let container = options?.challengeContainer
  let destroyed = false
  let client = null
  const get = () =>
    (client ??= load()
      .then((sdk) => {
        const made = sdk.createClient({
          ...options,
          challengeContainer: container,
        })
        if (destroyed) made.destroy()
        return made
      })
      .catch((error) => {
        client = null
        throw error
      }))
  return {
    getLyrics: (id) => get().then((c) => c.getLyrics(id)),
    search: (query) => get().then((c) => c.search(query)),
    setChallengeContainer(target) {
      container = target
      client?.then((c) => c.setChallengeContainer(target)).catch(() => {})
    },
    destroy() {
      destroyed = true
      client?.then((c) => c.destroy()).catch(() => {})
    },
  }
}

export const isSpicyLyricsError = (error) =>
  error instanceof Error && error.name === "SpicyLyricsError"
