import { useEffect, useMemo, useState } from 'react'
import { CATEGORIES, actionLabel, detailText, fetchLogs, onNewLog, toCsv } from './api'
import { Card, Empty, useSetup } from './AdminLayout'
import LogTable from './LogTable'

const PAGE = 100
const RANGES = [
  { id: '1', label: 'วันนี้', days: 0 },
  { id: '7', label: '7 วัน', days: 7 },
  { id: '30', label: '30 วัน', days: 30 },
  { id: 'all', label: 'ทั้งหมด' },
]
const sinceOf = (r) => {
  const x = RANGES.find((y) => y.id === r)
  if (!x || x.days == null) return undefined
  const d = new Date(new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Bangkok' }) + 'T00:00:00+07:00')
  return new Date(d.getTime() - x.days * 86400000).toISOString()
}

export default function ActivityLog() {
  const { ready } = useSetup()
  const [who, setWho] = useState('')
  const [cat, setCat] = useState('')
  const [range, setRange] = useState('7')
  const [q, setQ] = useState('')
  const [rows, setRows] = useState(null)
  const [more, setMore] = useState(false)
  const [err, setErr] = useState('')
  const [fresh, setFresh] = useState(() => new Set())

  useEffect(() => {
    if (!ready) return
    let alive = true
    setRows(null)
    setErr('')
    fetchLogs({ who, cat, since: sinceOf(range), limit: PAGE })
      .then((r) => {
        if (!alive) return
        setRows(r)
        setMore(r.length === PAGE)
      })
      .catch((e) => alive && setErr(e.message))
    return () => {
      alive = false
    }
  }, [ready, who, cat, range])

  // log ใหม่แบบเรียลไทม์: ถ้าตรงกับตัวกรองคน แทรกไว้บนสุด (หมวดเช็กอีกรอบตอนโหลดใหม่)
  useEffect(() => {
    if (!ready) return
    return onNewLog((row) => {
      if (who && row.who !== who) return
      if (cat && !matchCat(cat, row.action)) return
      setRows((r) => (r && !r.some((x) => x.id === row.id) ? [row, ...r] : r))
      setFresh((s) => new Set(s).add(row.id))
    })
  }, [ready, who, cat])

  const loadMore = async () => {
    try {
      const r = await fetchLogs({ who, cat, since: sinceOf(range), from: rows.length, limit: PAGE })
      setRows([...rows, ...r])
      setMore(r.length === PAGE)
    } catch (e) {
      setErr(e.message)
    }
  }

  const shown = useMemo(() => {
    if (!rows) return null
    const s = q.trim().toLowerCase()
    if (!s) return rows
    return rows.filter((r) => [r.who_name, actionLabel(r.action)[1], r.action, detailText(r), r.device].join(' ').toLowerCase().includes(s))
  }, [rows, q])

  const download = () => {
    const blob = new Blob([toCsv(shown || [])], { type: 'text/csv;charset=utf-8' })
    const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(blob), download: `activity-log-${new Date().toISOString().slice(0, 10)}.csv` })
    a.click()
    URL.revokeObjectURL(a.href)
  }

  return (
    <div className="adm-page">
      <header className="adm-page-h">
        <h1>Log กิจกรรม</h1>
        <p>ทุกอย่างที่ทำในแอป: ใครล็อกอินเป็นใคร ทำอะไร เมื่อไหร่ จากเครื่องไหน</p>
      </header>

      <div className="adm-filters">
        <Seg value={who} onChange={setWho} options={[['', 'ทุกคน'], ['A', 'Ploy'], ['B', 'Dream']]} />
        <select value={cat} onChange={(e) => setCat(e.target.value)} aria-label="หมวด">
          {CATEGORIES.map((c) => (
            <option key={c.id} value={c.id}>
              {c.label}
            </option>
          ))}
        </select>
        <Seg value={range} onChange={setRange} options={RANGES.map((r) => [r.id, r.label])} />
        <input type="search" placeholder="ค้นหา…" value={q} onChange={(e) => setQ(e.target.value)} />
        <button className="adm-btn ghost" onClick={download} disabled={!shown?.length}>
          ⬇️ CSV
        </button>
      </div>

      {err && <p className="adm-error">โหลดไม่สำเร็จ: {err}</p>}
      <Card>
        {ready === false ? (
          <Empty>ยังไม่มีตาราง activity_log — รัน supabase/admin.sql ก่อน</Empty>
        ) : !shown ? (
          <Empty>กำลังโหลด…</Empty>
        ) : (
          <>
            <p className="adm-count">{shown.length} รายการ{more ? '+' : ''}</p>
            <LogTable rows={shown} fresh={fresh} />
            {more && (
              <button className="adm-btn ghost block" onClick={loadMore}>
                โหลดเพิ่ม
              </button>
            )}
          </>
        )}
      </Card>
    </div>
  )
}

function matchCat(cat, action) {
  if (cat === 'auth') return ['login', 'logout', 'app.open'].includes(action)
  if (cat === 'feed') return action === 'dino.feed' || action === 'dino.fillBowl'
  if (cat === 'other') return /^(about|songs|admin)\./.test(action)
  return action.startsWith(cat + '.')
}

export function Seg({ value, onChange, options }) {
  return (
    <div className="adm-seg" role="radiogroup">
      {options.map(([v, l]) => (
        <button key={v} role="radio" aria-checked={value === v} className={value === v ? 'on' : ''} onClick={() => onChange(v)}>
          {l}
        </button>
      ))}
    </div>
  )
}
