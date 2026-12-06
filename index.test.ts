import { afterAll, expect, test } from "bun:test"
import { mkdtempSync, rmSync } from "node:fs"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { pathToFileURL } from "node:url"

const dir = mkdtempSync(join(tmpdir(), "client-sdk-"))
const sdkFile = join(dir, "sdk.js")
afterAll(() => rmSync(dir, { recursive: true, force: true }))

test("a failed CDN load is tried again on the next call", async () => {
  const source = await Bun.file(`${import.meta.dir}/index.js`).text()
  const loaderFile = join(dir, "loader.js")
  await Bun.write(
    loaderFile,
    source.replace("%SDK_CDN_URL%", pathToFileURL(sdkFile).href)
  )
  const loader = await import(pathToFileURL(loaderFile).href)
  const client = loader.createClient({ key: "sl_pk_test" })

  expect(
    await client.getLyrics("x").then(
      () => "loaded",
      () => "failed"
    )
  ).toBe("failed")
  await Bun.write(
    sdkFile,
    "export const createClient = () => ({ getLyrics: async (id) => `lyrics for ${id}` })\n"
  )
  expect(await client.getLyrics("a")).toBe("lyrics for a")
  expect(await loader.createClient({ key: "sl_pk_test" }).getLyrics("b")).toBe(
    "lyrics for b"
  )
})

test("isSpicyLyricsError checks the name", async () => {
  const { isSpicyLyricsError } = await import("./index.js")
  const error = Object.assign(new Error("x"), { name: "SpicyLyricsError" })
  expect(isSpicyLyricsError(error)).toBe(true)
  expect(isSpicyLyricsError(new Error("x"))).toBe(false)
  expect(isSpicyLyricsError({ name: "SpicyLyricsError" })).toBe(false)
})
