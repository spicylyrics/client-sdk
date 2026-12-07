# @spicylyrics/client-sdk

Synced lyrics and track search from [Spicy Lyrics](https://spicylyrics.org) on your website, with your app's client key (`sl_pk_...`).

This package holds the TypeScript types and a small loader. The SDK itself loads from the Spicy Lyrics CDN on the first call, so every site runs the current version without reinstalling.

The client SDK works for approved **Website** and **Library** apps. See the [docs](https://developers.spicylyrics.org/docs/sdk) for access, options and error codes.

A browser extension doesn't load the SDK from the CDN. It ships a copy of `sdk.global.js` instead, as [In a browser extension](https://developers.spicylyrics.org/docs/sdk#in-a-browser-extension) describes.

## Install

```sh
npm install @spicylyrics/client-sdk
```

## Use

```js
import { createClient } from "@spicylyrics/client-sdk"

const spicy = createClient({ key: "sl_pk_..." })

const lyrics = await spicy.getLyrics("4PTG3Z6ehGkBFwjybzWkR8")
const found = await spicy.search({
  title: "Never Gonna Give You Up",
  artist: "Rick Astley",
})
```

Each method resolves to the `Body` of the matching `/v1` response. Create one client and keep it: a new client means a new verification.

## Errors

```js
import { isSpicyLyricsError } from "@spicylyrics/client-sdk"

try {
  await spicy.getLyrics(id)
} catch (error) {
  if (!isSpicyLyricsError(error)) throw error
  console.warn(error.code, error.retryable)
}
```

Every error code is listed in the [docs](https://developers.spicylyrics.org/docs/sdk).

## License

See [LICENSE](LICENSE).
