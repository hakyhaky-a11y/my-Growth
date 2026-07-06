import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'
import type { WrongNote } from '../lib/types'

// 科目列表
const SUBJECTS = ['数学', '语文', '英语', '物理', '化学', '生物', '历史', '地理', '政治']

// 导出类型
type ExportScope = '全部' | '按科目' | '按标签' | '仅未掌握'
type ExportLayout = 'practice' | 'analysis'

// 导出打印页
export default function ExportPage() {
  const [notes, setNotes] = useState<WrongNote[]>([])
  const [scope, setScope] = useState<ExportScope>('全部')
  const [layout, setLayout] = useState<ExportLayout>('analysis')
  const [selectedSubject, setSelectedSubject] = useState('')
  const [selectedTag, setSelectedTag] = useState('')
  const [exporting, setExporting] = useState(false)

  // 所有标签
  const [allTags, setAllTags] = useState<string[]>([])

  // 加载错题列表
  useEffect(() => {
    loadNotes()
  }, [])

  const loadNotes = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return

      const { data, error } = await supabase
        .from('wrong_notes')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })

      if (error) throw error
      setNotes(data || [])

      // 提取所有标签
      const tagSet = new Set<string>()
      ;(data || []).forEach((note: WrongNote) => note.tags.forEach((tag: string) => tagSet.add(tag)))
      setAllTags(Array.from(tagSet))
    } catch (err) {
      console.error('加载错题失败:', err)
      setNotes([])
    }
  }

  // 根据范围筛选
  const getFilteredNotes = (): WrongNote[] => {
    switch (scope) {
      case '按科目':
        return notes.filter((n) => n.subject === selectedSubject)
      case '按标签':
        return notes.filter((n) => n.tags.includes(selectedTag))
      case '仅未掌握':
        return notes.filter((n) => n.mastery === '未掌握')
      default:
        return notes
    }
  }

  // 导出 PDF（使用 html2canvas + jspdf，支持中文）
  const handleExport = async () => {
    const filtered = getFilteredNotes()
    if (filtered.length === 0) {
      alert('没有符合条件的错题可导出')
      return
    }

    setExporting(true)

    try {
      // 动态导入
      const { jsPDF } = await import('jspdf')

      const doc = new jsPDF()
      const pageWidth = doc.internal.pageSize.getWidth()
      const margin = 15
      let y = 20

      // 标题
      doc.setFontSize(18)
      const title = layout === 'analysis' ? '错题集 - 解析版' : '错题集 - 练习版'
      doc.text(title, pageWidth / 2, y, { align: 'center' })
      y += 12

      // 日期和数量
      doc.setFontSize(10)
      doc.text(`生成日期：${new Date().toLocaleDateString('zh-CN')}    共 ${filtered.length} 道错题`, margin, y)
      y += 12

      filtered.forEach((note, index) => {
        // 检查是否需要换页
        if (y > 260) {
          doc.addPage()
          y = 20
        }

        // 题号和科目
        doc.setFontSize(13)
        doc.setTextColor(37, 99, 235)
        doc.text(`第 ${index + 1} 题  [${note.subject}]`, margin, y)
        y += 8

        // 难度和状态
        doc.setFontSize(9)
        doc.setTextColor(100, 100, 100)
        const stars = '★'.repeat(note.difficulty) + '☆'.repeat(5 - note.difficulty)
        const statusText = note.mastery === '已掌握' ? '已掌握' : '未掌握'
        doc.text(`难度：${stars}    状态：${statusText}`, margin, y)
        y += 7

        // 题目
        doc.setFontSize(11)
        doc.setTextColor(30, 30, 30)
        const questionLines = doc.splitTextToSize(note.question_text || '（图片题目）', pageWidth - margin * 2)
        doc.text(questionLines, margin, y)
        y += questionLines.length * 5.5 + 6

        // 练习版：留空作答区
        if (layout === 'practice') {
          doc.setDrawColor(200, 200, 200)
          doc.setLineWidth(0.3)
          doc.setTextColor(150, 150, 150)
          doc.text('作答区：', margin, y)
          y += 5
          for (let i = 0; i < 5; i++) {
            doc.line(margin, y + i * 8, pageWidth - margin, y + i * 8)
          }
          y += 45
        }

        // 解析版：显示答案和解析
        if (layout === 'analysis') {
          if (note.answer) {
            doc.setFontSize(10)
            doc.setTextColor(21, 128, 61)
            doc.text('【答案】', margin, y)
            y += 5
            doc.setTextColor(30, 30, 30)
            const answerLines = doc.splitTextToSize(note.answer, pageWidth - margin * 2)
            doc.text(answerLines, margin, y)
            y += answerLines.length * 5 + 5
          }

          if (note.explanation) {
            doc.setFontSize(10)
            doc.setTextColor(37, 99, 235)
            doc.text('【解析】', margin, y)
            y += 5
            doc.setTextColor(30, 30, 30)
            const expLines = doc.splitTextToSize(note.explanation, pageWidth - margin * 2)
            doc.text(expLines, margin, y)
            y += expLines.length * 5 + 5
          }
        }

        // 分隔线
        doc.setDrawColor(230, 230, 230)
        doc.line(margin, y, pageWidth - margin, y)
        y += 10
      })

      // 保存 PDF
      const fileName = `错题集-${layout === 'analysis' ? '解析版' : '练习版'}-${new Date().toLocaleDateString('zh-CN').replace(/\//g, '-')}.pdf`
      doc.save(fileName)
    } catch (err) {
      alert('导出失败，请重试')
      console.error('导出PDF失败:', err)
    } finally {
      setExporting(false)
    }
  }

  return (
    <div className="max-w-2xl mx-auto">
      <h2 className="text-xl font-bold text-gray-800 mb-6">导出错题</h2>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5 space-y-5">
        {/* 导出范围 */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            导出范围
          </label>
          <div className="grid grid-cols-2 gap-2">
            {([
              ['全部', '导出所有错题'],
              ['按科目', '选择科目导出'],
              ['按标签', '选择标签导出'],
              ['仅未掌握', '只导出未掌握的'],
            ] as const).map(([value, label]) => (
              <button
                key={value}
                onClick={() => setScope(value)}
                className={`p-3 rounded-lg text-sm border transition-colors text-left ${
                  scope === value
                    ? 'border-blue-500 bg-blue-50 text-blue-700'
                    : 'border-gray-200 text-gray-600 hover:border-gray-300'
                }`}
              >
                <span className="font-medium">{value}</span>
                <p className="text-xs mt-0.5 opacity-70">{label}</p>
              </button>
            ))}
          </div>
        </div>

        {/* 按科目选择 */}
        {scope === '按科目' && (
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              选择科目
            </label>
            <select
              value={selectedSubject}
              onChange={(e) => setSelectedSubject(e.target.value)}
              className="w-full border border-gray-300 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">请选择科目</option>
              {SUBJECTS.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>
        )}

        {/* 按标签选择 */}
        {scope === '按标签' && (
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              选择标签
            </label>
            <div className="flex flex-wrap gap-2">
              {allTags.map((tag) => (
                <button
                  key={tag}
                  onClick={() => setSelectedTag(tag)}
                  className={`px-3 py-1.5 rounded-full text-xs transition-colors ${
                    selectedTag === tag
                      ? 'bg-blue-600 text-white'
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
                >
                  {tag}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* 排版选择 */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            排版方式
          </label>
          <div className="flex gap-2">
            <button
              onClick={() => setLayout('practice')}
              className={`flex-1 p-3 rounded-lg text-sm border transition-colors ${
                layout === 'practice'
                  ? 'border-blue-500 bg-blue-50 text-blue-700'
                  : 'border-gray-200 text-gray-600 hover:border-gray-300'
              }`}
            >
              <span className="font-medium">练习版</span>
              <p className="text-xs mt-0.5 opacity-70">题目 + 留白答题区</p>
            </button>
            <button
              onClick={() => setLayout('analysis')}
              className={`flex-1 p-3 rounded-lg text-sm border transition-colors ${
                layout === 'analysis'
                  ? 'border-blue-500 bg-blue-50 text-blue-700'
                  : 'border-gray-200 text-gray-600 hover:border-gray-300'
              }`}
            >
              <span className="font-medium">解析版</span>
              <p className="text-xs mt-0.5 opacity-70">题目 + 答案 + 解析</p>
            </button>
          </div>
        </div>

        {/* 导出统计 */}
        <div className="bg-gray-50 rounded-lg p-3 text-sm text-gray-600">
          将导出 <span className="font-medium text-blue-600">{getFilteredNotes().length}</span> 道错题
        </div>

        {/* 导出按钮 */}
        <button
          onClick={handleExport}
          disabled={exporting || getFilteredNotes().length === 0}
          className="w-full bg-blue-600 text-white py-2.5 rounded-lg text-sm font-medium hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          {exporting ? (
            <span className="flex items-center justify-center gap-2">
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
              正在导出...
            </span>
          ) : (
            '导出 PDF'
          )}
        </button>
      </div>
    </div>
  )
}
