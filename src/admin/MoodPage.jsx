import { useEffect, useState } from 'react'
import { PEOPLE, fetchSettings, fmtDateTime, saveSettings } from './api'
import { Card, Empty, Who } from './AdminLayout'
import { MOODS, moodImage } from './moods'

/** เปลี่ยนอารมณ์ตัวละครที่ยืนอยู่หน้าแรกของแอป — แตะแล้วบันทึกทันที สองเครื่องเปลี่ยนตาม */
export default function MoodPage() {
  const [cur, setCur] = useState(undefined)
  const [busy, setBusy] = useState('')
  const [msg, setMsg] = useState({ ok: '', err: '' })

  useEffect(() => {
    fetchSettings()
      .then(setCur)
      .catch((e) => {
        setCur(null)
        setMsg({ ok: '', err: e.message })
      })
  }, [])

  const pick = async (who, mood) => {
    if ((cur?.mood?.[who] || 'normal') === mood) return
    setBusy(who + mood)
    setMsg({ ok: '', err: '' })
    try {
      const next = { mood: { ...(cur?.mood || {}), [who]: mood } }
      const saved = await saveSettings(next, cur, 'admin.mood', { who, mood })
      setCur({ ...saved, _updated: new Date().toISOString() })
      const m = MOODS.find((x) => x.id === mood)
      setMsg({ ok: `${PEOPLE[who].name} ตอนนี้ ${m.e} ${m.label} แล้ว — แอปที่เปิดอยู่จะเปลี่ยนภายในไม่กี่วินาที`, err: '' })
    } catch (e) {
      const hint = /items_coll_check|check constraint/i.test(e.message) ? ' — ต้องรัน supabase/admin.sql ก่อน' : ''
      setMsg({ ok: '', err: e.message + hint })
    } finally {
      setBusy('')
    }
  }

  return (
    <div className="adm-page">
      <header className="adm-page-h">
        <h1>อารมณ์ตัวละคร</h1>
        <p>แตะเลือกอารมณ์ของ Ploy กับ Dream ที่ยืนอยู่หน้าแรกของแอป</p>
      </header>
      {msg.ok && <p className="adm-ok">{msg.ok}</p>}
      {msg.err && <p className="adm-error">บันทึกไม่สำเร็จ: {msg.err}</p>}
      {cur === undefined ? (
        <Empty>กำลังโหลด…</Empty>
      ) : (
        ['A', 'B'].map((who) => {
          const now = cur?.mood?.[who] || 'normal'
          return (
            <Card
              key={who}
              title={
                <>
                  <Who who={who} /> ตอนนี้: {MOODS.find((m) => m.id === now)?.e} {MOODS.find((m) => m.id === now)?.label}
                </>
              }
            >
              <div className="mood-grid">
                {MOODS.map((m) => {
                  const img = moodImage(who, m.id)
                  return (
                    <button
                      key={m.id}
                      className={'mood' + (now === m.id ? ' on' : '') + (img ? '' : ' missing')}
                      onClick={() => pick(who, m.id)}
                      disabled={!!busy || !img}
                      aria-pressed={now === m.id}
                      title={img ? '' : 'ยังไม่มีรูปอารมณ์นี้ (รัน scripts/char-moods.mjs)'}
                    >
                      <span className="mood-pic">{img ? <img src={img} alt="" /> : <span className="mood-none">ยังไม่มีรูป</span>}</span>
                      <b>
                        {m.e} {m.label}
                      </b>
                      {busy === who + m.id && <small>กำลังบันทึก…</small>}
                    </button>
                  )
                })}
              </div>
            </Card>
          )
        })
      )}
      {cur?._updated && <p className="muted small">ตั้งค่าล่าสุดเมื่อ {fmtDateTime(cur._updated)}</p>}
    </div>
  )
}
