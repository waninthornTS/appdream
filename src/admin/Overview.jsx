import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  DINO_STATUS, SPECIES, actionLabel, activeDino, ago, authorOf, collLabel, fetchDinos, fetchItemChanges, fetchLogs, fetchSettings,
  fmtDateTime, onNewLog, startOfToday,
} from './api'
import { Card, Empty, Who, useSetup } from './AdminLayout'
import LogTable from './LogTable'
import { BG_OPTIONS, THEME_OPTIONS } from './themes'

export default function Overview() {
  const { ready } = useSetup()
  const [today, setToday] = useState(null)
  const [last, setLast] = useState({})
  const [recent, setRecent] = useState(null)
  const [dino, setDino] = useState(undefined)
  const [settings, setSettings] = useState(undefined)
  const [changes, setChanges] = useState(null)
  const [err, setErr] = useState('')
  const [tick, setTick] = useState(0)

  useEffect(() => {
    fetchDinos()
      .then((all) => setDino(activeDino(all)))
      .catch((e) => setErr(e.message))
    fetchSettings().then(setSettings).catch(() => setSettings(null))
    fetchItemChanges(12).then(setChanges).catch((e) => setErr(e.message))
  }, [tick])

  useEffect(() => {
    if (!ready) return
    fetchLogs({ since: startOfToday(), limit: 1000 }).then(setToday).catch((e) => setErr(e.message))
    fetchLogs({ limit: 12 }).then(setRecent).catch((e) => setErr(e.message))
    Promise.all(['A', 'B'].map((w) => fetchLogs({ who: w, limit: 1 }).then((r) => [w, r[0]]))).then((p) => setLast(Object.fromEntries(p)))
  }, [ready, tick])

  // log ใหม่เข้ามา → โหลดใหม่ (หน่วงนิดนึง รวมหลายรายการเป็นครั้งเดียว)
  useEffect(() => {
    if (!ready) return
    let t
    const off = onNewLog(() => {
      clearTimeout(t)
      t = setTimeout(() => setTick((x) => x + 1), 800)
    })
    return () => {
      clearTimeout(t)
      off()
    }
  }, [ready])

  const count = (fn) => (today ? today.filter(fn).length : '…')
  const feeds = (w) => count((r) => (r.action === 'dino.feed' || r.action === 'dino.fillBowl') && (!w || r.who === w))

  return (
    <div className="adm-page">
      <header className="adm-page-h">
        <h1>ภาพรวม</h1>
        <p>ใครทำอะไรในแอป Ploy &amp; Dream วันนี้</p>
      </header>
      {err && <p className="adm-error">โหลดข้อมูลไม่สำเร็จ: {err}</p>}

      {ready && (
        <div className="adm-stats">
          <Stat label="กิจกรรมวันนี้" value={count(() => true)} />
          {['A', 'B'].map((w) => (
            <Stat
              key={w}
              label={
                <>
                  <Who who={w} /> ใช้งานล่าสุด
                </>
              }
              value={last[w] ? ago(last[w].at) : '—'}
              sub={last[w] ? `${actionLabel(last[w].action)[1]} · ${last[w].device || ''}` : 'ยังไม่มีบันทึก'}
            />
          ))}
          <Stat label="ให้อาหารไดโนวันนี้" value={feeds()} sub={today ? `Ploy ${feeds('A')} · Dream ${feeds('B')}` : ''} />
        </div>
      )}

      <div className="adm-grid">
        <Card title="🦖 ไดโนตอนนี้" right={<Link to="/admin/dino">ดูทั้งหมด ›</Link>}>
          {dino === undefined ? <Empty>กำลังโหลด…</Empty> : !dino ? <Empty>ยังไม่มีไดโน</Empty> : <DinoMini d={dino} />}
        </Card>
        <Card title="🎨 ธีมแอปตอนนี้" right={<Link to="/admin/theme">เปลี่ยน ›</Link>}>
          {settings === undefined ? (
            <Empty>กำลังโหลด…</Empty>
          ) : (
            <ThemeMini s={settings} />
          )}
        </Card>
      </div>

      {ready ? (
        <Card title="📜 กิจกรรมล่าสุด" right={<Link to="/admin/log">ดู log ทั้งหมด ›</Link>}>
          {recent ? <LogTable rows={recent} compact /> : <Empty>กำลังโหลด…</Empty>}
        </Card>
      ) : (
        <Card title="🗂️ การเปลี่ยนแปลงล่าสุดในฐานข้อมูล (items)">
          <ItemChanges rows={changes} />
        </Card>
      )}
    </div>
  )
}

function Stat({ label, value, sub }) {
  return (
    <div className="adm-stat">
      <span className="adm-stat-l">{label}</span>
      <b className="adm-stat-v">{value}</b>
      {sub && <small>{sub}</small>}
    </div>
  )
}

export function DinoMini({ d }) {
  return (
    <div className="dino-mini">
      <div className="dino-mini-name">
        <b>{d.name || SPECIES[d.species] || d.species}</b>
        <span>{SPECIES[d.species]}</span>
      </div>
      <p>
        {DINO_STATUS[d.status]}
        {d.paused ? ' · ⏸️ พักการเลี้ยงอยู่' : ''}
        {d.sickSince ? ' · 🤒 ป่วย' : ''}
      </p>
      {d.status === 'alive' && (
        <p className="muted">
          อิ่ม {Math.round(d.food?.v ?? 0)}% (บันทึกเมื่อ {d.food?.at ? fmtDateTime(new Date(d.food.at).toISOString()) : '—'})
        </p>
      )}
    </div>
  )
}

function ThemeMini({ s }) {
  const th = THEME_OPTIONS.find((t) => t.id === (s?.theme || 'xmas'))
  const bg = BG_OPTIONS.find((b) => b.id === (s?.bg || 'auto'))
  return (
    <div className="theme-mini">
      <span className="theme-mini-sw" style={{ background: bg?.swatch }} />
      <div>
        <b>
          {th?.e} {th?.label}
        </b>
        <p className="muted">
          พื้นหลัง: {bg?.label}
          {s?._updated ? ` · ตั้งเมื่อ ${fmtDateTime(s._updated)}` : ' · (ค่าเริ่มต้นในโค้ด)'}
        </p>
      </div>
    </div>
  )
}

function ItemChanges({ rows }) {
  if (!rows) return <Empty>กำลังโหลด…</Empty>
  if (!rows.length) return <Empty>ยังไม่มีข้อมูล</Empty>
  return (
    <div className="adm-table-wrap">
      <table className="adm-table">
        <thead>
          <tr>
            <th>เวลา</th>
            <th>หมวด</th>
            <th>รายการ</th>
            <th>คนเขียน</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => {
            const [e, name] = collLabel(r.coll)
            const a = authorOf(r)
            return (
              <tr key={r.id}>
                <td className="t-time">
                  {fmtDateTime(r.updated_at)}
                  <small>{ago(r.updated_at)}</small>
                </td>
                <td>
                  {e} {name}
                  {r.deleted && <small className="t-sub">ถูกลบ</small>}
                </td>
                <td className="t-detail">{r.data?.title || r.data?.place || r.data?.text || r.data?.name || r.id}</td>
                <td>{a ? <Who who={a} /> : <span className="muted">—</span>}</td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}
