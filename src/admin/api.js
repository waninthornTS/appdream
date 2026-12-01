// หลังบ้านของ appforluv (Ploy & Dream) — ต่อฐานข้อมูล Supabase ตัวเดียวกับแอป
// ค่าเชื่อมต่อเป็น anon/public key ตัวเดียวกับที่อยู่ใน appforluv/src/cloud.config.ts (ไม่ใช่รหัสลับ)
// เปลี่ยนได้ด้วย .env.local: VITE_LUV_SUPABASE_URL / VITE_LUV_SUPABASE_KEY
import { createClient } from '@supabase/supabase-js'

const URL = import.meta.env.VITE_LUV_SUPABASE_URL || 'https://hlyrrbfqztgdluopglni.supabase.co'
const KEY =
  import.meta.env.VITE_LUV_SUPABASE_KEY ||
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImhseXJyYmZxenRnZGx1b3BnbG5pIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTEzMDcyNjMsImV4cCI6MjEwNjg4MzI2M30.DP82icuKHS685-KtD0n_8qUv75efzjYaRRcZ9C4zqZ4'

export const sb = createClient(URL, KEY, { auth: { persistSession: false, autoRefreshToken: false } })
export const PROJECT_REF = URL.replace(/^https:\/\/|\.supabase\.co.*$/g, '')

// ---------- คน ----------
export const PEOPLE = {
  A: { name: 'Ploy', color: '#e0457b', soft: '#ffe0ea' },
  B: { name: 'Dream', color: '#3f8fc4', soft: '#e2f1ff' },
}
export const nameOf = (who, fallback) => PEOPLE[who]?.name || fallback || 'ไม่ทราบ'

// ---------- ชื่อแอ็กชันภาษาไทย ----------
export const ACTIONS = {
  login: ['🔑', 'เข้าสู่ระบบ'],
  logout: ['🚪', 'ออกจากระบบ'],
  'app.open': ['📱', 'เปิดแอป'],
  'dino.feed': ['🍖', 'ให้อาหารไดโน'],
  'dino.fillBowl': ['🥣', 'ใส่อาหารในจาน'],
  'dino.emptyBowl': ['🗑️', 'เทอาหารในจานทิ้ง'],
  'dino.bath': ['🛁', 'อาบน้ำไดโน'],
  'dino.clean': ['🧹', 'ทำความสะอาดห้อง'],
  'dino.hug': ['🤗', 'กอดไดโน'],
  'dino.medicine': ['💊', 'ให้ยาไดโน'],
  'dino.sleep': ['😴', 'พาไดโนเข้านอน'],
  'dino.wake': ['☀️', 'ปลุกไดโน'],
  'dino.play': ['🎮', 'เล่นเกมกับไดโน'],
  'dino.fireOn': ['🔥', 'เปิดเตาไฟ'],
  'dino.fireOff': ['🧯', 'ปิดเตาไฟ'],
  'dino.warm': ['🥚', 'แตะอุ่นไข่'],
  'dino.hatch': ['🐣', 'ไข่ฟักแล้ว'],
  'dino.adopt': ['🌳', 'รับไข่ใบใหม่ (ตัวเก่าไปสวน)'],
  'dino.rename': ['✏️', 'ตั้งชื่อไดโน'],
  'dino.outfit': ['👗', 'แต่งตัวไดโน'],
  'dino.pause': ['⏸️', 'พักการเลี้ยงไดโน'],
  'dino.resume': ['▶️', 'เลี้ยงไดโนต่อ'],
  'letters.create': ['💌', 'เขียนจดหมาย'],
  'letters.open': ['📬', 'เปิดอ่านจดหมาย'],
  'letters.delete': ['🗑️', 'ลบจดหมาย'],
  'admin.theme': ['🎨', 'เปลี่ยนธีม (หลังบ้าน)'],
  'admin.mood': ['🎭', 'เปลี่ยนอารมณ์ตัวละคร (หลังบ้าน)'],
}
const COLL_NAME = {
  memories: ['📔', 'ไดอารี่'],
  events: ['📅', 'นัด/ปฏิทิน'],
  trips: ['✈️', 'ทริป'],
  about: ['💗', 'ชอบ/ไม่ชอบ'],
  songs: ['🎵', 'เพลง'],
  letters: ['💌', 'จดหมาย'],
  dino: ['🦖', 'ไดโน'],
  settings: ['🎨', 'ตั้งค่าแอป'],
  spotify: ['🎧', 'Spotify'],
}
const VERB = { create: 'เพิ่ม', update: 'แก้ไข', delete: 'ลบ' }

export function actionLabel(action) {
  if (ACTIONS[action]) return ACTIONS[action]
  const [coll, verb] = action.split('.')
  if (COLL_NAME[coll] && VERB[verb]) return [COLL_NAME[coll][0], `${VERB[verb]}${COLL_NAME[coll][1]}`]
  return ['•', action]
}
export const collLabel = (c) => COLL_NAME[c] || ['•', c]

/** หมวดสำหรับตัวกรอง log */
export const CATEGORIES = [
  { id: '', label: 'ทั้งหมด' },
  { id: 'auth', label: '🔑 เข้าระบบ / เปิดแอป', apply: (q) => q.in('action', ['login', 'logout', 'app.open']) },
  { id: 'feed', label: '🍖 ให้อาหารไดโน', apply: (q) => q.in('action', ['dino.feed', 'dino.fillBowl']) },
  { id: 'dino', label: '🦖 ไดโนทั้งหมด', apply: (q) => q.like('action', 'dino.%') },
  { id: 'memories', label: '📔 ไดอารี่', apply: (q) => q.like('action', 'memories.%') },
  { id: 'events', label: '📅 นัด', apply: (q) => q.like('action', 'events.%') },
  { id: 'trips', label: '✈️ ทริป', apply: (q) => q.like('action', 'trips.%') },
  { id: 'letters', label: '💌 จดหมาย', apply: (q) => q.like('action', 'letters.%') },
  { id: 'other', label: '✨ อื่นๆ', apply: (q) => q.or('action.like.about.%,action.like.songs.%,action.like.admin.%') },
]

export const SPECIES = {
  trex: 'ทีเร็กซ์', styra: 'สไตราโคซอรัส', pachy: 'แพคีเซฟาโลซอรัส', galli: 'แกลลิไมมัส',
  diplo: 'ดิปโพลโดคัส', elas: 'เอลาสโมซอรัส', ptero: 'เทอโรซอร์', flame: 'ไดเมโทรดอน',
  galaxy: 'พาราซอโรโลฟัสกาแล็กซี', phoenix: 'เทอโรซอร์ฟีนิกซ์', crystal: 'ไดโนคริสตัล', lava: 'แองคิโลซอรัสลาวา',
}
export const DINO_STATUS = { egg: '🥚 ไข่', alive: '🦖 กำลังเลี้ยง', grown: '🌳 โตแล้ว (อยู่ในสวน)', star: '⭐ เป็นดาวแล้ว' }

/** สรุปรายละเอียด log เป็นข้อความสั้นๆ */
export function detailText(row) {
  const d = row.detail || {}
  const parts = []
  if (d.dino || d.species) parts.push(d.dino || SPECIES[d.species] || d.species)
  if (d.food) parts.push(`อาหาร: ${d.food}`)
  if (d.game) parts.push(`${d.game === 'shoot' ? 'เกมยิงไข่' : 'เกมวิ่ง'} ${d.score ?? 0} คะแนน · ได้อาหาร ${d.prize ?? 0}`)
  if (d.taps != null) parts.push(`แตะแล้ว ${d.taps} ครั้ง`)
  if (d.to) parts.push(`ชื่อใหม่: ${d.to}`)
  if (d.title) parts.push(`“${d.title}”`)
  if (d.date) parts.push(d.date)
  if (d.openDate) parts.push(`เปิดได้ ${d.openDate}`)
  if (d.theme) parts.push(`ธีม ${d.theme}${d.bg ? ` · พื้นหลัง ${d.bg}` : ''}`)
  if (d.mood) parts.push(`${nameOf(d.who, '')} → ${d.mood}`)
  return parts.join(' · ')
}

// ---------- เวลา (ไทย) ----------
const TZ = 'Asia/Bangkok'
export const fmtDateTime = (iso) =>
  new Date(iso).toLocaleString('th-TH', { timeZone: TZ, day: 'numeric', month: 'short', year: '2-digit', hour: '2-digit', minute: '2-digit' })
export const fmtTime = (iso) => new Date(iso).toLocaleTimeString('th-TH', { timeZone: TZ, hour: '2-digit', minute: '2-digit' })
export const dayKey = (t) => new Date(t).toLocaleDateString('en-CA', { timeZone: TZ }) // YYYY-MM-DD
export const fmtDay = (key) =>
  new Date(`${key}T12:00:00+07:00`).toLocaleDateString('th-TH', { timeZone: TZ, weekday: 'short', day: 'numeric', month: 'short' })
export function ago(iso) {
  const s = Math.round((Date.now() - new Date(iso).getTime()) / 1000)
  if (s < 60) return 'เมื่อกี้'
  if (s < 3600) return `${Math.floor(s / 60)} นาทีที่แล้ว`
  if (s < 86400) return `${Math.floor(s / 3600)} ชม. ที่แล้ว`
  return `${Math.floor(s / 86400)} วันที่แล้ว`
}
/** เวลาเริ่มวันนี้ (เวลาไทย) เป็น ISO */
export const startOfToday = () => new Date(`${dayKey(Date.now())}T00:00:00+07:00`).toISOString()
export const daysAgoIso = (n) => new Date(new Date(startOfToday()).getTime() - n * 86400000).toISOString()

// ---------- ข้อมูล ----------
/** ตาราง activity_log ยังไม่มี (ยังไม่ได้รัน supabase/admin.sql) */
export const isMissingTable = (e) => !!e && (e.code === '42P01' || e.code === 'PGRST205' || /activity_log/.test(e.message || ''))

export async function fetchLogs({ who = '', cat = '', since, until, from = 0, limit = 100 } = {}) {
  let q = sb.from('activity_log').select('*').order('at', { ascending: false }).range(from, from + limit - 1)
  if (who) q = q.eq('who', who)
  const c = CATEGORIES.find((x) => x.id === cat)
  if (c?.apply) q = c.apply(q)
  if (since) q = q.gte('at', since)
  if (until) q = q.lt('at', until)
  const { data, error } = await q
  if (error) throw error
  return data || []
}

/** การเปลี่ยนแปลงล่าสุดในตาราง items (มีมาตั้งแต่ก่อนมี log — บอกได้ว่าใครเขียน ถ้ารายการนั้นเก็บชื่อไว้) */
export async function fetchItemChanges(limit = 150) {
  const { data, error } = await sb
    .from('items')
    .select('id, coll, data, deleted, updated_at')
    .neq('coll', 'spotify')
    .order('updated_at', { ascending: false })
    .limit(limit)
  if (error) throw error
  return data || []
}
export const authorOf = (item) => item.data?.author || item.data?.from || item.data?.who || null

export async function fetchDinos() {
  const { data, error } = await sb.from('items').select('id, data, deleted, updated_at').eq('coll', 'dino').eq('deleted', false)
  if (error) throw error
  return (data || []).map((r) => ({ ...r.data, id: r.id, _updated: r.updated_at }))
}

export const SETTINGS_ID = 'app-settings'
export async function fetchSettings() {
  const { data, error } = await sb.from('items').select('data, updated_at').eq('id', SETTINGS_ID).maybeSingle()
  if (error) throw error
  return data ? { ...data.data, _updated: data.updated_at } : null
}
export async function saveSettings(next, prev, action = 'admin.theme', detail) {
  const now = Date.now()
  const data = { ...(prev || {}), ...next, id: SETTINGS_ID, createdAt: prev?.createdAt || now, updatedAt: now, updatedBy: 'admin' }
  delete data._updated
  const { error } = await sb.from('items').upsert({ id: SETTINGS_ID, coll: 'settings', data, deleted: false })
  if (error) throw error
  // บันทึกไว้ใน log ด้วย (ถ้ามีตาราง)
  await sb.from('activity_log').insert({
    id: now.toString(36) + Math.random().toString(36).slice(2, 8),
    who: null,
    who_name: 'หลังบ้าน',
    action,
    coll: 'settings',
    item_id: SETTINGS_ID,
    detail: detail || { theme: data.theme, bg: data.bg },
    device: 'admin',
    at: new Date(now).toISOString(),
  })
  return data
}

/** ฟัง log ใหม่แบบเรียลไทม์ */
export function onNewLog(cb) {
  const ch = sb
    .channel('admin-activity')
    .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'activity_log' }, (p) => cb(p.new))
    .subscribe()
  return () => {
    sb.removeChannel(ch)
  }
}

export function toCsv(rows) {
  const head = ['เวลา', 'ใคร', 'ทำอะไร', 'รายละเอียด', 'อุปกรณ์', 'action']
  const esc = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`
  const lines = rows.map((r) => [fmtDateTime(r.at), r.who_name || nameOf(r.who, '-'), actionLabel(r.action)[1], detailText(r), r.device, r.action].map(esc).join(','))
  return '﻿' + [head.map(esc).join(','), ...lines].join('\n')
}

/** ตัวที่กำลังเลี้ยงอยู่ (ไข่หรือมีชีวิต) — ล่าสุด */
export const activeDino = (all) =>
  all.filter((d) => d.status === 'alive' || d.status === 'egg').sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0))[0] || null
