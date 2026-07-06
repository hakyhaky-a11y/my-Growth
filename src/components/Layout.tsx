import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'

// 页面布局：顶部导航 + 底部 Tab 导航
export default function Layout() {
  const navigate = useNavigate()

  // 登出
  const handleLogout = async () => {
    await supabase.auth.signOut()
    navigate('/login')
  }

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
      isActive
        ? 'bg-blue-600 text-white'
        : 'text-gray-600 hover:bg-gray-100'
    }`

  const mobileTabClass = ({ isActive }: { isActive: boolean }) =>
    `flex flex-col items-center text-xs gap-0.5 py-2 transition-colors ${
      isActive ? 'text-blue-600' : 'text-gray-400'
    }`

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* 顶部导航栏 */}
      <header className="bg-white shadow-sm border-b border-gray-100 sticky top-0 z-40">
        <div className="max-w-4xl mx-auto px-4 h-14 flex items-center justify-between">
          {/* 应用名称 */}
          <h1 className="text-lg font-bold text-blue-600">学生错题集</h1>

          {/* 桌面端导航链接 */}
          <nav className="hidden md:flex items-center gap-1">
            <NavLink to="/" className={navLinkClass}>
              首页
            </NavLink>
            <NavLink to="/ai-quiz" className={navLinkClass}>
              AI 出题
            </NavLink>
            <NavLink to="/export" className={navLinkClass}>
              导出
            </NavLink>
            <button
              onClick={handleLogout}
              className="ml-2 px-3 py-2 rounded-lg text-sm font-medium text-gray-500 hover:bg-gray-100 hover:text-red-500 transition-colors"
            >
              登出
            </button>
          </nav>

          {/* 移动端登出按钮 */}
          <button
            onClick={handleLogout}
            className="md:hidden text-gray-400 hover:text-red-500"
            title="登出"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
            </svg>
          </button>
        </div>
      </header>

      {/* 页面内容 */}
      <main className="flex-1 max-w-4xl mx-auto w-full px-4 py-4 pb-24 md:pb-4">
        <Outlet />
      </main>

      {/* 移动端底部 Tab 导航 */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 z-40">
        <div className="flex items-center justify-around max-w-md mx-auto">
          <NavLink to="/" className={mobileTabClass}>
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-4 0a1 1 0 01-1-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 01-1 1" />
            </svg>
            <span>首页</span>
          </NavLink>
          <NavLink to="/add" className={mobileTabClass}>
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            <span>添加</span>
          </NavLink>
          <NavLink to="/ai-quiz" className={mobileTabClass}>
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
            </svg>
            <span>AI出题</span>
          </NavLink>
          <NavLink to="/export" className={mobileTabClass}>
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
            <span>导出</span>
          </NavLink>
        </div>
      </nav>
    </div>
  )
}
