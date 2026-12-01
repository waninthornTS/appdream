import { createContext, useContext, useEffect, useState } from 'react'
import { Link, NavLink, Outlet } from 'react-router-dom'
import { PROJECT_REF, isMissingTable, sb } from './api'
import './admin.css'

const NAV = [
  { to: '/admin', label: 'ภาพรวม', e: '🏠', end: true },
  { to: '/admin/log', label: 'Log กิจกรรม', e: '📜' },
  { to: '/admin/dino', label: 'เลี้ยงไดโน', e: '🦖' },
  { to: '/admin/mood', label: 'อารมณ์ตัวละคร', e: '🎭' },
  { to: '/admin/theme', label: 'ธีมแอป', e: '🎨' },
]

const SetupCtx = createContext({ ready: null })
/** ready: null = กำลังเช็ก, true = มีตาราง activity_log แล้ว, false = ยังไม่ได้รัน admin.sql */
export const useSetup = () => useContext(SetupCtx)

export default function AdminLayout() {
  const [ready, setReady] = useState(null)
  useEffect(() => {
    document.title = 'หลังบ้าน · Ploy & Dream'
    sb.from('activity_log')
      .select('id')
      .limit(1)
      .then(({ error }) => setReady(!error ? true : isMissingTable(error) ? false : true))
    return () => {
      document.title = 'Leafy Desk'
    }
  }, [])

  return (
    <SetupCtx.Provider value={{ ready }}>
      <div className="adm">
        <aside className="adm-side">
          <div className="adm-brand">
            <span className="adm-logo">🧸</span>
            <div>
              <b>หลังบ้าน</b>
              <small>Ploy &amp; Dream</small>
            </div>
          </div>
          <nav className="adm-nav">
            {NAV.map((n) => (
              <NavLink key={n.to} to={n.to} end={n.end} className={({ isActive }) => 'adm-nav-a' + (isActive ? ' on' : '')}>
                <span aria-hidden="true">{n.e}</span> {n.label}
              </NavLink>
            ))}
          </nav>
          <Link to="/" className="adm-back">
            ‹ กลับ Leafy Desk
          </Link>
        </aside>
        <main className="adm-main">
          {ready === false && <SetupBanner />}
          <Outlet />
        </main>
      </div>
    </SetupCtx.Provider>
  )
}

function SetupBanner() {
  return (
    <div className="adm-banner">
      <b>⚠️ ยังไม่ได้เปิดระบบบันทึก log</b>
      <p>
        ต้องรันไฟล์ <code>appforluv/supabase/admin.sql</code> หนึ่งครั้งที่{' '}
        <a href={`https://supabase.com/dashboard/project/${PROJECT_REF}/sql/new`} target="_blank" rel="noreferrer">
          Supabase → SQL Editor
        </a>{' '}
        (สร้างตาราง <code>activity_log</code> + อนุญาตการตั้งค่าธีม) แล้วอัป appforluv เวอร์ชันใหม่ขึ้นเว็บ — ระหว่างนี้หน้าภาพรวมจะแสดงการเปลี่ยนแปลงจากตาราง <code>items</code> แทน
      </p>
    </div>
  )
}

/** ป้ายชื่อคน (สี + ชื่อ) */
export function Who({ who, name }) {
  const label = name || (who === 'A' ? 'Ploy' : who === 'B' ? 'Dream' : 'ไม่ทราบ')
  return <span className={`adm-who who-${who || 'x'}`}>{label}</span>
}

export function Card({ title, right, children, className = '' }) {
  return (
    <section className={`adm-card ${className}`}>
      {(title || right) && (
        <header className="adm-card-h">
          <h2>{title}</h2>
          {right}
        </header>
      )}
      {children}
    </section>
  )
}

export function Empty({ children }) {
  return <p className="adm-empty">{children}</p>
}
