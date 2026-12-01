import { HashRouter, Route, Routes } from 'react-router-dom'
import Layout from './components/Layout'
import Home from './pages/Home'
import { CategoryPage, LearnHome, NotFound, TopicPage } from './pages/Learn'
import { ChordDetail, ChordsHome } from './pages/Chords'
import Saved from './pages/Saved'
import { lazy, Suspense } from 'react'

// หลังบ้านของแอป Ploy & Dream (appforluv) — โหลดแยกเฉพาะตอนเปิด #/admin
const AdminLayout = lazy(() => import('./admin/AdminLayout'))
const Overview = lazy(() => import('./admin/Overview'))
const ActivityLog = lazy(() => import('./admin/ActivityLog'))
const DinoCare = lazy(() => import('./admin/DinoCare'))
const ThemePage = lazy(() => import('./admin/ThemePage'))
const MoodPage = lazy(() => import('./admin/MoodPage'))

export default function App() {
  return (
    <HashRouter>
      <Routes>
        <Route path="admin" element={<Suspense fallback={null}><AdminLayout /></Suspense>}>
          <Route index element={<Suspense fallback={null}><Overview /></Suspense>} />
          <Route path="log" element={<Suspense fallback={null}><ActivityLog /></Suspense>} />
          <Route path="dino" element={<Suspense fallback={null}><DinoCare /></Suspense>} />
          <Route path="theme" element={<Suspense fallback={null}><ThemePage /></Suspense>} />
          <Route path="mood" element={<Suspense fallback={null}><MoodPage /></Suspense>} />
        </Route>
        <Route element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="learn" element={<LearnHome />} />
          <Route path="learn/:cat" element={<CategoryPage />} />
          <Route path="learn/:cat/:topic" element={<TopicPage />} />
          <Route path="chords" element={<ChordsHome />} />
          <Route path="chords/:k/:s" element={<ChordDetail />} />
          <Route path="saved" element={<Saved />} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </HashRouter>
  )
}
