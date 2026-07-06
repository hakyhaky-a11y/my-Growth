import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import type { WrongNote } from '../lib/types'

// 错题详情页
export default function NoteDetailPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const [note, setNote] = useState<WrongNote | null>(null)
  const [loading, setLoading] = useState(true)
  const [errorMsg, setErrorMsg] = useState('')
  const [editingTags, setEditingTags] = useState(false)
  const [newTag, setNewTag] = useState('')
  const [tags, setTags] = useState<string[]>([])

  // 加载错题详情
  useEffect(() => {
    if (!id) return
    loadNote()
  }, [id])

  const loadNote = async () => {
    try {
      setLoading(true)
      setErrorMsg('')
      const { data, error } = await supabase
        .from('wrong_notes')
        .select('*')
        .eq('id', id)
        .single()

      if (error) throw error
      setNote(data)
      setTags(data.tags || [])
    } catch (err) {
      setErrorMsg('加载错题详情失败')
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  // 切换掌握状态
  const toggleMastery = async () => {
    if (!note) return
    const newMastery = note.mastery === '已掌握' ? '未掌握' : '已掌握'
    try {
      const { error } = await supabase
        .from('wrong_notes')
        .update({ mastery: newMastery })
        .eq('id', note.id)
      if (error) throw error
      setNote({ ...note, mastery: newMastery })
    } catch (err) {
      alert('更新状态失败')
      console.error(err)
    }
  }

  // 添加标签
  const addTag = async () => {
    const tag = newTag.trim()
    if (!tag || tags.includes(tag)) return
    const updatedTags = [...tags, tag]
    try {
      const { error } = await supabase
        .from('wrong_notes')
        .update({ tags: updatedTags })
        .eq('id', note!.id)
      if (error) throw error
      setTags(updatedTags)
      setNewTag('')
    } catch (err) {
      alert('添加标签失败')
      console.error(err)
    }
  }

  // 移除标签
  const removeTag = async (tag: string) => {
    const updatedTags = tags.filter((t) => t !== tag)
    try {
      const { error } = await supabase
        .from('wrong_notes')
        .update({ tags: updatedTags })
        .eq('id', note!.id)
      if (error) throw error
      setTags(updatedTags)
    } catch (err) {
      alert('移除标签失败')
      console.error(err)
    }
  }

  // 删除错题
  const deleteNote = async () => {
    if (!note) return
    if (!confirm('确定要删除这道错题吗？删除后无法恢复。')) return
    try {
      const { error } = await supabase
        .from('wrong_notes')
        .delete()
        .eq('id', note.id)
      if (error) throw error
      navigate('/')
    } catch (err) {
      alert('删除失败')
      console.error(err)
    }
  }

  // 加载中
  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    )
  }

  // 错误或不存在
  if (!note) {
    return (
      <div className="text-center py-20">
        <p className="text-gray-500">{errorMsg || '错题不存在'}</p>
        <button
          onClick={() => navigate('/')}
          className="mt-4 text-blue-600 hover:text-blue-700 text-sm"
        >
          返回首页
        </button>
      </div>
    )
  }

  return (
    <div className="max-w-2xl mx-auto">
      {/* 返回按钮和操作 */}
      <div className="flex items-center justify-between mb-4">
        <button
          onClick={() => navigate('/')}
          className="text-sm text-gray-500 hover:text-gray-700 flex items-center gap-1"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
          返回
        </button>
        <button
          onClick={deleteNote}
          className="text-sm text-red-500 hover:text-red-700"
        >
          删除
        </button>
      </div>

      {/* 错题内容卡片 */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 space-y-5">
        {/* 头部信息 */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="text-sm font-medium text-blue-600 bg-blue-50 px-2.5 py-1 rounded">
              {note.subject}
            </span>
            <div className="flex items-center gap-0.5">
              {[1, 2, 3, 4, 5].map((star) => (
                <span
                  key={star}
                  className={`text-sm ${star <= note.difficulty ? 'text-yellow-400' : 'text-gray-300'}`}
                >
                  ★
                </span>
              ))}
            </div>
          </div>
          <button
            onClick={toggleMastery}
            className={`px-3 py-1 rounded-full text-sm transition-colors ${
              note.mastery === '已掌握'
                ? 'bg-green-100 text-green-700 hover:bg-green-200'
                : 'bg-red-100 text-red-700 hover:bg-red-200'
            }`}
          >
            {note.mastery}
          </button>
        </div>

        {/* 题目照片 */}
        {note.image_url && (
          <div>
            <h3 className="text-sm font-medium text-gray-500 mb-2">题目照片</h3>
            <img
              src={note.image_url}
              alt="题目照片"
              className="w-full rounded-lg border border-gray-200"
            />
          </div>
        )}

        {/* 题目 */}
        <div>
          <h3 className="text-sm font-medium text-gray-500 mb-2">题目</h3>
          <div className="bg-gray-50 rounded-lg p-4 text-sm text-gray-800 leading-relaxed whitespace-pre-wrap">
            {note.question_text || '（无文字内容）'}
          </div>
        </div>

        {/* 答案 */}
        {note.answer && (
          <div>
            <h3 className="text-sm font-medium text-gray-500 mb-2">正确答案</h3>
            <div className="bg-green-50 rounded-lg p-4 text-sm text-green-800 leading-relaxed whitespace-pre-wrap">
              {note.answer}
            </div>
          </div>
        )}

        {/* 解析 */}
        {note.explanation && (
          <div>
            <h3 className="text-sm font-medium text-gray-500 mb-2">解析</h3>
            <div className="bg-blue-50 rounded-lg p-4 text-sm text-blue-800 leading-relaxed whitespace-pre-wrap">
              {note.explanation}
            </div>
          </div>
        )}

        {/* 标签 */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-sm font-medium text-gray-500">标签</h3>
            <button
              onClick={() => setEditingTags(!editingTags)}
              className="text-xs text-blue-600 hover:text-blue-700"
            >
              {editingTags ? '完成' : '编辑'}
            </button>
          </div>
          <div className="flex flex-wrap gap-2">
            {tags.map((tag) => (
              <span
                key={tag}
                className="inline-flex items-center gap-1 bg-gray-100 text-gray-700 text-xs px-2.5 py-1 rounded-full"
              >
                {tag}
                {editingTags && (
                  <button
                    onClick={() => removeTag(tag)}
                    className="text-gray-400 hover:text-red-500"
                  >
                    ×
                  </button>
                )}
              </span>
            ))}
          </div>
          {editingTags && (
            <div className="flex gap-2 mt-2">
              <input
                type="text"
                value={newTag}
                onChange={(e) => setNewTag(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault()
                    addTag()
                  }
                }}
                placeholder="输入新标签"
                className="flex-1 border border-gray-300 rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <button
                onClick={addTag}
                className="bg-blue-600 text-white px-3 py-1.5 rounded-lg text-sm hover:bg-blue-700"
              >
                添加
              </button>
            </div>
          )}
        </div>

        {/* 创建时间 */}
        <div className="text-xs text-gray-400 text-right">
          添加于 {new Date(note.created_at).toLocaleString('zh-CN')}
        </div>
      </div>
    </div>
  )
}
