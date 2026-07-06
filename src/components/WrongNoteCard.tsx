import { Link } from 'react-router-dom'
import type { WrongNote } from '../lib/types'

// 标签颜色映射
const tagColors: Record<string, string> = {
  '函数': 'bg-blue-100 text-blue-700',
  '几何': 'bg-purple-100 text-purple-700',
  '代数': 'bg-green-100 text-green-700',
  '概率': 'bg-orange-100 text-orange-700',
  '力学': 'bg-red-100 text-red-700',
  '电磁': 'bg-yellow-100 text-yellow-700',
  '语法': 'bg-pink-100 text-pink-700',
  '阅读': 'bg-teal-100 text-teal-700',
  '写作': 'bg-indigo-100 text-indigo-700',
  '词汇': 'bg-cyan-100 text-cyan-700',
}

// 获取标签颜色，未匹配则使用默认
function getTagColor(tag: string): string {
  return tagColors[tag] || 'bg-gray-100 text-gray-700'
}

// 错题卡片组件
interface WrongNoteCardProps {
  note: WrongNote;
}

export default function WrongNoteCard({ note }: WrongNoteCardProps) {
  return (
    <Link
      to={`/note/${note.id}`}
      className="block bg-white rounded-xl shadow-sm border border-gray-100 p-4 hover:shadow-md transition-shadow duration-200"
    >
      {/* 科目和难度 */}
      <div className="flex items-center justify-between mb-2">
        <span className="text-sm font-medium text-blue-600 bg-blue-50 px-2 py-0.5 rounded">
          {note.subject}
        </span>
        <div className="flex items-center gap-0.5">
          {[1, 2, 3, 4, 5].map((star) => (
            <span
              key={star}
              className={`text-xs ${star <= note.difficulty ? 'text-yellow-400' : 'text-gray-300'}`}
            >
              ★
            </span>
          ))}
        </div>
      </div>

      {/* 题目照片缩略图 */}
      {note.image_url && (
        <div className="mb-3">
          <img
            src={note.image_url}
            alt="题目照片"
            className="w-full h-32 object-cover rounded-lg"
          />
        </div>
      )}

      {/* 题目文字（截断） */}
      <p className="text-gray-800 text-sm leading-relaxed mb-3 line-clamp-3">
        {note.question_text}
      </p>

      {/* 标签 */}
      <div className="flex flex-wrap gap-1.5 mb-3">
        {note.tags.map((tag) => (
          <span
            key={tag}
            className={`text-xs px-2 py-0.5 rounded-full ${getTagColor(tag)}`}
          >
            {tag}
          </span>
        ))}
      </div>

      {/* 掌握状态 */}
      <div className="flex items-center justify-between">
        <span
          className={`text-xs px-2 py-0.5 rounded ${
            note.mastery === '已掌握'
              ? 'bg-green-100 text-green-700'
              : 'bg-red-100 text-red-700'
          }`}
        >
          {note.mastery}
        </span>
        <span className="text-xs text-gray-400">
          {new Date(note.created_at).toLocaleDateString('zh-CN')}
        </span>
      </div>
    </Link>
  )
}
