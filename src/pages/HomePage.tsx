import { useState, useEffect, useMemo } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import type { WrongNote } from '../lib/types'
import WrongNoteCard from '../components/WrongNoteCard'
import TagFilter from '../components/TagFilter'

// 科目列表
const SUBJECTS = ['数学', '语文', '英语', '物理', '化学', '生物', '历史', '地理', '政治']

// 首页：错题列表 + 筛选
export default function HomePage() {
  const [notes, setNotes] = useState<WrongNote[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [selectedSubject, setSelectedSubject] = useState('')
  const [selectedTags, setSelectedTags] = useState<string[]>([])
  const [masteryFilter, setMasteryFilter] = useState<'全部' | '未掌握' | '已掌握'>('全部')

  // 加载错题列表
  useEffect(() => {
    loadNotes()
  }, [])

  const loadNotes = async () => {
    try {
      setLoading(true)
      setError('')
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return

      const { data, error: fetchError } = await supabase
        .from('wrong_notes')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })

      if (fetchError) throw fetchError
      setNotes(data || [])
    } catch (err) {
      // 如果 Supabase 未配置，显示空列表
      console.error('加载错题失败:', err)
      setNotes([])
    } finally {
      setLoading(false)
    }
  }

  // 提取所有唯一标签
  const allTags = useMemo(() => {
    const tagSet = new Set<string>()
    notes.forEach((note) => note.tags.forEach((tag) => tagSet.add(tag)))
    return Array.from(tagSet)
  }, [notes])

  // 切换标签选择
  const toggleTag = (tag: string) => {
    setSelectedTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    )
  }

  // 筛选后的错题列表
  const filteredNotes = useMemo(() => {
    return notes.filter((note) => {
      if (selectedSubject && note.subject !== selectedSubject) return false
      if (masteryFilter !== '全部' && note.mastery !== masteryFilter) return false
      if (selectedTags.length > 0 && !selectedTags.some((tag) => note.tags.includes(tag))) return false
      return true
    })
  }, [notes, selectedSubject, masteryFilter, selectedTags])

  // 统计各标签错题数量
  const tagStats = useMemo(() => {
    const stats: Record<string, number> = {}
    notes.forEach((note) => {
      note.tags.forEach((tag) => {
        stats[tag] = (stats[tag] || 0) + 1
      })
    })
    return stats
  }, [notes])

  return (
    <div>
      {/* 筛选栏 */}
      <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100 mb-4 space-y-3">
        {/* 科目筛选 */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-sm text-gray-500">科目：</span>
          <select
            value={selectedSubject}
            onChange={(e) => setSelectedSubject(e.target.value)}
            className="text-sm border border-gray-300 rounded-lg px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">全部科目</option>
            {SUBJECTS.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>

          {/* 掌握状态筛选 */}
          <select
            value={masteryFilter}
            onChange={(e) => setMasteryFilter(e.target.value as '全部' | '未掌握' | '已掌握')}
            className="text-sm border border-gray-300 rounded-lg px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="全部">全部状态</option>
            <option value="未掌握">未掌握</option>
            <option value="已掌握">已掌握</option>
          </select>
        </div>

        {/* 标签筛选 */}
        <TagFilter
          tags={allTags}
          selectedTags={selectedTags}
          onToggle={toggleTag}
          onClear={() => setSelectedTags([])}
        />
      </div>

      {/* 加载中 */}
      {loading && (
        <div className="flex items-center justify-center py-20">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
        </div>
      )}

      {/* 错题列表 */}
      {!loading && filteredNotes.length === 0 && (
        <div className="text-center py-20">
          <div className="text-6xl mb-4">📝</div>
          <p className="text-gray-500 text-sm">
            {notes.length === 0 ? '还没有错题，快去添加吧！' : '没有符合条件的错题'}
          </p>
        </div>
      )}

      {!loading && filteredNotes.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {filteredNotes.map((note) => (
            <WrongNoteCard key={note.id} note={note} />
          ))}
        </div>
      )}

      {/* 右下角统计面板（桌面端） */}
      {!loading && Object.keys(tagStats).length > 0 && (
        <div className="hidden md:block fixed right-4 top-20 bg-white rounded-xl shadow-sm border border-gray-100 p-4 w-48">
          <h3 className="text-sm font-medium text-gray-700 mb-3">标签统计</h3>
          <div className="space-y-2">
            {Object.entries(tagStats)
              .sort((a, b) => b[1] - a[1])
              .map(([tag, count]) => (
                <div key={tag} className="flex items-center justify-between text-xs">
                  <span className="text-gray-600">{tag}</span>
                  <span className="bg-blue-50 text-blue-600 px-2 py-0.5 rounded-full">
                    {count}
                  </span>
                </div>
              ))}
          </div>
        </div>
      )}

      {/* 浮动添加按钮 */}
      <Link
        to="/add"
        className="fixed bottom-24 md:bottom-8 right-6 bg-blue-600 text-white w-14 h-14 rounded-full flex items-center justify-center shadow-lg hover:bg-blue-700 transition-colors z-30"
        title="添加错题"
      >
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
        </svg>
      </Link>

      {/* 错误提示 */}
      {error && (
        <div className="fixed bottom-24 md:bottom-8 left-1/2 -translate-x-1/2 bg-red-500 text-white text-sm px-4 py-2 rounded-lg shadow-lg">
          {error}
        </div>
      )}
    </div>
  )
}
