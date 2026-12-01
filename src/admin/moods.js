// ต้องตรงกับ appforluv/src/characters/moods.ts
// รูปอยู่ที่ src/admin/chars/ (คัดลอกมาจาก appforluv/src/assets/characters/ และ .../moods/)
export const MOODS = [
  { id: 'normal', e: '🙂', label: 'ปกติ' },
  { id: 'love', e: '🥰', label: 'มีความรัก' },
  { id: 'laugh', e: '😆', label: 'หัวเราะ' },
  { id: 'shy', e: '😳', label: 'เขิน' },
  { id: 'sad', e: '😢', label: 'เศร้า' },
  { id: 'sulky', e: '😤', label: 'งอน' },
  { id: 'surprised', e: '😲', label: 'ตกใจ' },
  { id: 'sleepy', e: '😴', label: 'ง่วง' },
]
export const moodLabel = (id) => MOODS.find((m) => m.id === (id || 'normal')) || MOODS[0]

const imgs = import.meta.glob('./chars/*.{png,webp}', { eager: true, query: '?url', import: 'default' })
const CHAR = { A: 'ploy', B: 'dream' }
/** รูปตัวละครตามอารมณ์ (ไม่มีรูปอารมณ์นั้น = null) */
export function moodImage(who, mood) {
  const key = CHAR[who]
  if (!mood || mood === 'normal') return imgs[`./chars/${key}.png`]
  return imgs[`./chars/${key}-${mood}.webp`] || null
}
