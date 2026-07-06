import { HashRouter, Routes, Route, Navigate } from 'react-router-dom'
import Layout from './components/Layout'
import AuthGuard from './components/AuthGuard'
import LoginPage from './pages/LoginPage'
import HomePage from './pages/HomePage'
import AddNotePage from './pages/AddNotePage'
import NoteDetailPage from './pages/NoteDetailPage'
import AIQuizPage from './pages/AIQuizPage'
import ExportPage from './pages/ExportPage'

// 路由配置（使用 HashRouter 适配 GitHub Pages 静态托管）
export default function App() {
  return (
    <HashRouter>
      <Routes>
        {/* 登录页（独立布局，不在 Layout 内） */}
        <Route path="/login" element={<LoginPage />} />

        {/* 需要登录的路由 */}
        <Route element={<AuthGuard />}>
          <Route element={<Layout />}>
            <Route path="/" element={<HomePage />} />
            <Route path="/add" element={<AddNotePage />} />
            <Route path="/note/:id" element={<NoteDetailPage />} />
            <Route path="/ai-quiz" element={<AIQuizPage />} />
            <Route path="/export" element={<ExportPage />} />
          </Route>
        </Route>

        {/* 404 重定向到首页 */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </HashRouter>
  )
}
