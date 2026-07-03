import sharp from 'sharp'
import { statSync } from 'fs'

const input = 'src/assets/villa-cover.jpg'

const img = sharp(input)
const meta = await img.metadata()
console.log(`Original: ${meta.width}x${meta.height}, ${Math.round(meta.size / 1024)} KB`)

await sharp(input)
  .resize({ width: Math.min(meta.width, 1920), withoutEnlargement: true })
  .webp({ quality: 80 })
  .toFile('src/assets/villa-cover.webp')

console.log(`WebP: ${Math.round(statSync('src/assets/villa-cover.webp').size / 1024)} KB`)

await sharp(input)
  .resize({ width: 640 })
  .jpeg({ quality: 70 })
  .toFile('src/assets/villa-cover-sm.jpg')

console.log(`Mobile JPEG: ${Math.round(statSync('src/assets/villa-cover-sm.jpg').size / 1024)} KB`)
