import { useEffect, useMemo, useState } from 'react'
import { DINO_STATUS, PEOPLE, SPECIES, activeDino, ago, dayKey, daysAgoIso, fetchDinos, fetchLogs, fmtDateTime, fmtDay, onNewLog } from './api'
import { Card, Empty, Who, useSetup } from './AdminLayout'
import LogTable from './LogTable'
import { Seg } from './ActivityLog'

const DAYS = 14
const FEED = ['dino.feed', 'dino.fillBowl']
const iso = (ms) => (ms ? new Date(ms).toISOString() : null)

export default function DinoCare() {
  const { ready } = useSetup()
  const [dinos, setDinos] = useState(null)
  const [logs, setLogs] = useState(null)
  const [show, setShow] = useState('feed')
  const [err, setErr] = useState('')
  const [tick, setTick] = useState(0)

  useEffect(() => {
    fetchDinos().then(setDinos).catch((e) => setErr(e.message))
  }, [tick])
  useEffect(() => {
    if (!ready) return
    fetchLogs({ cat: 'dino', since: daysAgoIso(DAYS - 1), limit: 2000 }).then(setLogs).catch((e) => setErr(e.message))
  }, [ready, tick])
  useEffect(() => {
    if (!ready) return
    let t
    const off = onNewLog((r) => {
      if (!r.action.startsWith('dino.')) return
      clearTimeout(t)
      t = setTimeout(() => setTick((x) => x + 1), 800)
    })
    return () => {
      clearTimeout(t)
      off()
    }
  }, [ready])

  const d = dinos && activeDino(dinos)
  const feeds = useMemo(() => (logs || []).filter((r) => FEED.includes(r.action)), [logs])
  const garden = (dinos || []).filter((x) => x.status === 'grown' || x.status === 'star').sort((a, b) => (b.endedAt || 0) - (a.endedAt || 0))

  return (
    <div className="adm-page">
      <header className="adm-page-h">
        <h1>เลี้ยงไดโน</h1>
        <p>ใครให้อาหาร / ดูแลไดโนเวลาไหนบ้าง</p>
      </header>
      {err && <p className="adm-error">โหลดไม่สำเร็จ: {err}</p>}

      <div className="adm-grid">
        <Card title="🦖 ตัวที่เลี้ยงอยู่">{!dinos ? <Empty>กำลังโหลด…</Empty> : !d ? <Empty>ยังไม่มีไดโน</Empty> : <DinoDetail d={d} />}</Card>
        <Card title="🍖 สรุปการให้อาหาร (14 วัน)">
          {!ready ? (
            <Empty>{ready === false ? 'ต้องรัน admin.sql ก่อน ถึงจะรู้ว่าใครให้อาหาร' : 'กำลังโหลด…'}</Empty>
          ) : !logs ? (
            <Empty>กำลังโหลด…</Empty>
          ) : (
            <FeedSummary feeds={feeds} />
          )}
        </Card>
      </div>

      {ready && logs && (
        <Card title="📊 ให้อาหารต่อวัน">
          <FeedChart feeds={feeds} />
        </Card>
      )}

      {ready && (
        <Card
          title="🕒 ประวัติการดูแล"
          right={
            <Seg
              value={show}
              onChange={setShow}
              options={[
                ['feed', 'ให้อาหาร'],
                ['all', 'ทุกอย่าง'],
              ]}
            />
          }
        >
          {!logs ? <Empty>กำลังโหลด…</Empty> : <LogTable rows={show === 'feed' ? feeds : logs} />}
        </Card>
      )}

      {d && <GameStats d={d} />}

      {garden.length > 0 && (
        <Card title={`🌳 สวนไดโน (${garden.length} ตัว)`}>
          <ul className="garden-list">
            {garden.map((x) => (
              <li key={x.id}>
                <b>{x.name || SPECIES[x.species]}</b>
                <span>
                  {SPECIES[x.species]} · {DINO_STATUS[x.status]}
                  {x.endedAt ? ` · ${fmtDateTime(iso(x.endedAt))}` : ''}
                </span>
              </li>
            ))}
          </ul>
        </Card>
      )}
    </div>
  )
}

function Meter({ label, m }) {
  const v = Math.max(0, Math.min(100, Math.round(m?.v ?? 0)))
  return (
    <div className="meter">
      <span>{label}</span>
      <div className="meter-bar">
        <i style={{ width: `${v}%` }} />
      </div>
      <b>{v}%</b>
    </div>
  )
}

function DinoDetail({ d }) {
  const now = Date.now()
  const sleeping = d.sleep && (d.sleep.until ?? Infinity) > now
  const pantry = Object.values(d.pantry || {}).reduce((a, b) => a + (b || 0), 0)
  return (
    <div className="dino-detail">
      <div className="dino-mini-name">
        <b>{d.name || SPECIES[d.species]}</b>
        <span>{SPECIES[d.species]}</span>
      </div>
      <p>
        {DINO_STATUS[d.status]}
        {d.paused ? ' · ⏸️ พักการเลี้ยงอยู่' : ''}
        {sleeping ? ' · 😴 หลับอยู่' : ''}
        {d.sickSince ? ' · 🤒 ป่วย' : ''}
      </p>
      {d.status === 'egg' ? (
        <p className="muted">แตะอุ่นไข่แล้ว {d.taps ?? (d.warm?.A || 0) + (d.warm?.B || 0)} / 20 ครั้ง</p>
      ) : (
        <>
          <p className="muted small">ค่าพลังตอนบันทึกล่าสุด ({ago(d._updated)}) — ในแอปจะค่อยๆ ลดลงตามเวลา</p>
          <Meter label="🍖 อิ่ม" m={d.food} />
          <Meter label="🎈 สนุก" m={d.fun} />
          <Meter label="🛁 สะอาด" m={d.bath} />
          <Meter label="⚡ พลังงาน" m={d.energy} />
          <ul className="kv">
            <li>
              <span>เกิดเมื่อ</span>
              <b>{d.hatchedAt ? fmtDateTime(iso(d.hatchedAt)) : '—'}</b>
            </li>
            <li>
              <span>จานอาหาร</span>
              <b>{d.bowl ? `ใส่ไว้ ${fmtDateTime(iso(d.bowl.at))} · กิน ${d.bowl.n || 0} รอบ` : 'ว่าง'}</b>
            </li>
            <li>
              <span>อาหารในคลัง</span>
              <b>{d.pantry ? `${pantry} ชิ้น` : 'ของเริ่มต้น'}</b>
            </li>
            <li>
              <span>อาบน้ำ / ออกกำลัง</span>
              <b>
                {d.bathDays?.length || 0} วัน / {d.workoutDays?.length || 0} วัน
              </b>
            </li>
          </ul>
        </>
      )}
    </div>
  )
}

function FeedSummary({ feeds }) {
  const by = (w) => feeds.filter((r) => r.who === w)
  const today = dayKey(Date.now())
  return (
    <div className="feed-sum">
      {['A', 'B'].map((w) => {
        const rows = by(w)
        const t = rows.filter((r) => dayKey(r.at) === today).length
        return (
          <div key={w} className={`feed-sum-p who-bg-${w}`}>
            <Who who={w} />
            <b className="big">{rows.length}</b>
            <small>ครั้งใน 14 วัน · วันนี้ {t} ครั้ง</small>
            <small>ล่าสุด: {rows[0] ? `${fmtDateTime(rows[0].at)} (${ago(rows[0].at)})` : '—'}</small>
          </div>
        )
      })}
    </div>
  )
}

/** แท่งซ้อนต่อวัน: Ploy (ล่าง) + Dream (บน) — ชี้ดูตัวเลขได้ มีตารางให้สลับดู */
function FeedChart({ feeds }) {
  const [hover, setHover] = useState(null)
  const [table, setTable] = useState(false)
  const days = useMemo(() => {
    const out = []
    for (let i = DAYS - 1; i >= 0; i--) {
      const key = dayKey(new Date(daysAgoIso(i)).getTime() + 12 * 3600000)
      out.push({ key, A: 0, B: 0 })
    }
    for (const r of feeds) {
      const d = out.find((x) => x.key === dayKey(r.at))
      if (d && (r.who === 'A' || r.who === 'B')) d[r.who]++
    }
    return out
  }, [feeds])
  const max = Math.max(4, ...days.map((d) => d.A + d.B))
  const top = Math.ceil(max / 2) * 2
  const H = 160

  return (
    <div className="chart">
      <div className="chart-top">
        <div className="legend">
          {['A', 'B'].map((w) => (
            <span key={w}>
              <i style={{ background: PEOPLE[w].color }} /> {PEOPLE[w].name}
            </span>
          ))}
        </div>
        <button className="adm-btn ghost sm" onClick={() => setTable((t) => !t)}>
          {table ? 'ดูกราฟ' : 'ดูเป็นตาราง'}
        </button>
      </div>
      {table ? (
        <div className="adm-table-wrap">
          <table className="adm-table">
            <thead>
              <tr>
                <th>วัน</th>
                <th>Ploy</th>
                <th>Dream</th>
                <th>รวม</th>
              </tr>
            </thead>
            <tbody>
              {[...days].reverse().map((d) => (
                <tr key={d.key}>
                  <td>{fmtDay(d.key)}</td>
                  <td>{d.A}</td>
                  <td>{d.B}</td>
                  <td>{d.A + d.B}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="bars" style={{ '--h': `${H}px` }}>
          <div className="bars-grid" aria-hidden="true">
            {[top, top / 2, 0].map((v) => (
              <span key={v} style={{ bottom: `${(v / top) * H}px` }}>
                <em>{v}</em>
              </span>
            ))}
          </div>
          {days.map((d, i) => (
            <div
              key={d.key}
              className={'bar-col' + (hover === i ? ' hov' : '')}
              onMouseEnter={() => setHover(i)}
              onMouseLeave={() => setHover(null)}
              onFocus={() => setHover(i)}
              onBlur={() => setHover(null)}
              tabIndex={0}
              aria-label={`${fmtDay(d.key)}: Ploy ${d.A} ครั้ง, Dream ${d.B} ครั้ง`}
            >
              <div className="bar-stack" style={{ height: H }}>
                {d.A > 0 && <i className="seg" style={{ height: (d.A / top) * H, background: PEOPLE.A.color }} />}
                {d.B > 0 && <i className="seg" style={{ height: (d.B / top) * H, background: PEOPLE.B.color }} />}
              </div>
              <span className="bar-x">{i % 2 === (DAYS - 1) % 2 ? fmtDay(d.key).replace(/^\S+\s/, '') : ''}</span>
              {hover === i && (
                <div className={'tip' + (i > DAYS - 4 ? ' left' : '')}>
                  <b>{fmtDay(d.key)}</b>
                  <span>
                    <i style={{ background: PEOPLE.A.color }} />
                    Ploy <b>{d.A}</b>
                  </span>
                  <span>
                    <i style={{ background: PEOPLE.B.color }} />
                    Dream <b>{d.B}</b>
                  </span>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

function GameStats({ d }) {
  const games = [
    ['shoot', '🥚 เกมยิงไข่'],
    ['games', '🏃 เกมวิ่ง'],
  ].filter(([k]) => d[k])
  if (!games.length) return null
  return (
    <Card title="🎮 สถิติเล่นเกมกับไดโน (ตัวนี้)">
      <div className="adm-table-wrap">
        <table className="adm-table">
          <thead>
            <tr>
              <th>เกม</th>
              <th>ใคร</th>
              <th>เล่น (รอบ)</th>
              <th>คะแนนสูงสุด</th>
              <th>ได้อาหาร</th>
            </tr>
          </thead>
          <tbody>
            {games.flatMap(([k, label]) =>
              ['A', 'B'].map((w) => {
                const s = d[k]?.[w]
                return (
                  <tr key={k + w}>
                    <td>{label}</td>
                    <td>
                      <Who who={w} />
                    </td>
                    <td>{s?.plays ?? 0}</td>
                    <td>{s?.best ?? 0}</td>
                    <td>{s?.food ?? 0}</td>
                  </tr>
                )
              }),
            )}
          </tbody>
        </table>
      </div>
    </Card>
  )
}
