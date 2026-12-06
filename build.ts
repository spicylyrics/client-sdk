const value = process.env.SDK_CDN_ORIGIN
const cdn = value && URL.canParse(value) ? new URL(value) : null
if (!cdn || cdn.protocol !== "https:") {
  console.error("SDK_CDN_ORIGIN must be an https URL")
  process.exit(1)
}

const dir = import.meta.dir
const out = `${dir}/dist`
await Bun.$`rm -rf ${out}`

const loader = await Bun.file(`${dir}/index.js`).text()
if (!loader.includes("%SDK_CDN_URL%")) {
  console.error("index.js lost its %SDK_CDN_URL% placeholder")
  process.exit(1)
}
await Bun.write(
  `${out}/index.js`,
  loader.replaceAll("%SDK_CDN_URL%", `${cdn.origin}/sdk.js`)
)

const { scripts, devDependencies, ...pkg } = await Bun.file(`${dir}/package.json`).json()
await Bun.write(`${out}/package.json`, `${JSON.stringify(pkg, null, 2)}\n`)
for (const file of ["index.d.ts", "README.md", "LICENSE"]) {
  await Bun.write(`${out}/${file}`, Bun.file(`${dir}/${file}`))
}

console.log(`dist: ${pkg.name}@${pkg.version}, loads ${cdn.origin}/sdk.js`)
