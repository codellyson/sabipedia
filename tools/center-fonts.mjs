// Newsreader ships with less room above its letters than below, so centred labels sit high next to icons.
// This moves its ascent and descent so the middle of a line is the middle of a capital letter. The two still
// add up to the same height, so line heights do not change. Run it again only after replacing the font files.
import { readFileSync, writeFileSync } from 'node:fs'
import { brotliCompressSync, brotliDecompressSync, constants } from 'node:zlib'

const HHEA = 2, OS2 = 6 // WOFF2 known-table numbers

for (const name of ['newsreader-var', 'newsreader-italic-var']) {
 const path = new URL(`../public/fonts/${name}.woff2`, import.meta.url)
 const file = readFileSync(path)
 if (file.toString('latin1', 0, 4) !== 'wOF2') throw new Error(`${name} is not a WOFF2 file`)

 // Walk the table directory to find where each table starts in the decompressed data.
 let at = 48, offset = 0
 const number = () => { let value = 0; for (;;) { const byte = file[at++]; value = value * 128 + (byte & 127); if (!(byte & 128)) return value } }
 const start = {}
 for (let i = 0; i < file.readUInt16BE(12); i++) {
  const flags = file[at++], table = flags & 63, version = flags >> 6
  if (table === 63) at += 4
  const length = number(), transformed = table === 10 || table === 11 ? version !== 3 : version !== 0
  start[table] = offset
  offset += transformed ? number() : length
 }
 const data = brotliDecompressSync(file.subarray(at, at + file.readUInt32BE(20)))
 if (data.length !== offset) throw new Error(`${name}: unexpected table layout`)

 const height = data.readInt16BE(start[HHEA] + 4) - data.readInt16BE(start[HHEA] + 6)
 const ascent = Math.round((height + data.readInt16BE(start[OS2] + 88)) / 2), descent = ascent - height
 data.writeInt16BE(ascent, start[HHEA] + 4); data.writeInt16BE(descent, start[HHEA] + 6)
 data.writeInt16BE(ascent, start[OS2] + 68); data.writeInt16BE(descent, start[OS2] + 70)

 const packed = brotliCompressSync(data, { params: { [constants.BROTLI_PARAM_MODE]: constants.BROTLI_MODE_FONT, [constants.BROTLI_PARAM_QUALITY]: 11, [constants.BROTLI_PARAM_SIZE_HINT]: data.length } })
 const output = Buffer.concat([file.subarray(0, at), packed, Buffer.alloc((4 - (at + packed.length) % 4) % 4)])
 output.writeUInt32BE(output.length, 8); output.writeUInt32BE(packed.length, 20)
 writeFileSync(path, output)
 console.log(`${name}: ascent ${ascent}, descent ${descent}, ${output.length} bytes`)
}
