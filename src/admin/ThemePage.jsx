import { useEffect, useState } from 'react'
import { fetchSettings, fmtDateTime, saveSettings } from './api'
import { Card, Empty } from './AdminLayout'
import { BG_OPTIONS, THEME_OPTIONS } from './themes'


export default function ThemePage() {
  const [cur, setCur] = useState(undefined)
  const [theme, setTheme] = useState('xmas')
  const [bg, setBg] = useState('auto')
  const [state, setState] = useState({ busy: false, msg: '', err: '' })

  useEffect(() => {
    fetchSettings()
      .then((s) => {
        setCur(s)
        setTheme(s?.theme || 'xmas')
        setBg(s?.bg || 'auto')
      })
      .catch((e) => {
        setCur(null)
        setState((x) => ({ ...x, err: e.message }))
      })
  }, [])

  const dirty = theme !== (cur?.theme || 'xmas') || bg !== (cur?.bg || 'auto')
  const save = async () => {
    setState({ busy: true, msg: '', err: '' })
    try {
      const saved = await saveSettings({ theme, bg }, cur)
      setCur({ ...saved, _updated: new Date().toISOString() })
      setState({ busy: false, msg: 'บันทึกแล้ว ✓ แอปที่เปิดอยู่จะเปลี่ยนสีภายในไม่กี่วินาที', err: '' })
    } catch (e) {
      const hint = /items_coll_check|check constraint/i.test(e.message) ? ' — ต้องรัน supabase/admin.sql ก่อน (อนุญาต coll = settings)' : ''
      setState({ busy: false, msg: '', err: e.message + hint })
    }
  }

  const bgo = BG_OPTIONS.find((b) => b.id === bg)
  const th = THEME_OPTIONS.find((t) => t.id === theme)

  return (
    <div className="adm-page">
      <header className="adm-page-h">
        <h1>ธีมแอป</h1>
        <p>เปลี่ยนธีมและสีพื้นหลังของแอป Ploy &amp; Dream — ทั้งสองเครื่องเปลี่ยนตามทันที</p>
      </header>

      {cur === undefined ? (
        <Empty>กำลังโหลด…</Empty>
      ) : (
        <div className="theme-wrap">
          <div className="theme-opts">
            <Card title="ธีม">
              <div className="opt-list">
                {THEME_OPTIONS.map((t) => (
                  <button key={t.id} className={'opt' + (theme === t.id ? ' on' : '')} onClick={() => setTheme(t.id)} aria-pressed={theme === t.id}>
                    <span className="opt-e">{t.e}</span>
                    <span>
                      <b>{t.label}</b>
                      <small>{t.desc}</small>
                    </span>
                  </button>
                ))}
              </div>
            </Card>
            <Card title="สีพื้นหลัง">
              <div className="sw-grid">
                {BG_OPTIONS.map((b) => (
                  <button key={b.id} className={'sw' + (bg === b.id ? ' on' : '')} onClick={() => setBg(b.id)} aria-pressed={bg === b.id}>
                    <span className="sw-chip" style={{ background: b.swatch }} />
                    <b>{b.label}</b>
                    {b.desc && <small>{b.desc}</small>}
                  </button>
                ))}
              </div>
            </Card>
          </div>

          <Card title="ตัวอย่าง" className="theme-prev-card">
            <div className={'phone' + (bgo?.dark ? ' dark' : '')} style={{ background: bgo?.swatch }}>
              {theme === 'xmas' && <div className="phone-snow" aria-hidden="true">❄ ❄ ❄ ❄ ❄</div>}
              <div className="phone-clock">🕐 12:30 น.</div>
              <div className="phone-card">
                <b style={{ color: th?.accent }}>Ploy &amp; Dream</b>
                <span>คบกันมา 101 วัน 💕</span>
                <i style={{ background: th?.accent }}>บันทึก</i>
              </div>
              <div className="phone-card sm" />
              <div className="phone-tab" />
            </div>
            <p className="muted small">
              ตอนนี้ในแอป: {THEME_OPTIONS.find((t) => t.id === (cur?.theme || 'xmas'))?.label} ·{' '}
              {BG_OPTIONS.find((b) => b.id === (cur?.bg || 'auto'))?.label}
              {cur?._updated ? ` (ตั้งเมื่อ ${fmtDateTime(cur._updated)})` : ' (ค่าเริ่มต้นในโค้ด)'}
            </p>
            <button className="adm-btn block" disabled={!dirty || state.busy} onClick={save}>
              {state.busy ? 'กำลังบันทึก…' : dirty ? 'บันทึกและใช้ในแอป' : 'ใช้อยู่แล้ว'}
            </button>
            {state.msg && <p className="adm-ok">{state.msg}</p>}
            {state.err && <p className="adm-error">บันทึกไม่สำเร็จ: {state.err}</p>}
          </Card>
        </div>
      )}
    </div>
  )
}
