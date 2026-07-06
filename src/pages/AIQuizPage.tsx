import { useState } from 'react'

// Mock 数据：模拟 AI 生成的同类题目
const MOCK_QUESTIONS: Record<string, string[]> = {
  '函数': [
    '已知 f(x) = x² - 2x + 3，求 f(x) 的最小值。',
    '若 f(x) = 2x + 1，g(x) = x² - 1，求 f(g(2)) 的值。',
    '函数 f(x) = log₂(x + 1) 的定义域是什么？',
    '判断函数 f(x) = x³ 是否为奇函数。',
    '已知 f(x) = ax² + bx + c，f(0) = 1, f(1) = 0, f(2) = 3，求 a, b, c。',
  ],
  '几何': [
    '在等腰三角形 ABC 中，AB = AC，角 A = 40°，求角 B 的度数。',
    '已知圆的半径为 5cm，求圆的面积。（取 π = 3.14）',
    '在直角三角形中，两条直角边分别为 3 和 4，求斜边长度。',
    '平行四边形的对角线互相平分，请证明。',
    '一个正方体的对角线长为 √3，求正方体的边长。',
  ],
  '代数': [
    '解方程：2x + 5 = 15',
    '计算：(-3)² - 4 × (-2) 的值。',
    '化简：(a + b)² - (a - b)²',
    '已知 x + 1/x = 3，求 x² + 1/x² 的值。',
    '因式分解：x² - 5x + 6',
  ],
  '概率': [
    '一个骰子投掷一次，得到偶数的概率是多少？',
    '从 1 到 10 中随机取一个数，是质数的概率是多少？',
    '同时抛两枚硬币，至少一枚正面朝上的概率是多少？',
    '一副扑克牌中随机抽一张，是红色的概率是多少？',
    '某班有 30 名同学，其中 18 人喜欢篮球，15 人喜欢足球，5 人都不喜欢，随机选一人同时喜欢篮球和足球的概率是多少？',
  ],
  '力学': [
    '一个 10kg 的物体放在光滑水平面上，受 20N 水平力作用，求加速度。',
    '弹簧弹力与形变量的关系是什么？写出胡克定律。',
    '两个力 F₁ = 3N 和 F₂ = 4N，夹角为 90°，求合力大小。',
    '一个物体从 10m 高处自由落体，求落地速度。（g = 10m/s²）',
    '什么是惯性？请举例说明。',
  ],
  '电磁': [
    '电荷间的相互作用力遵循什么定律？',
    '电流的方向是如何规定的？',
    '一个电阻两端电压为 6V，通过电流为 2A，求电阻值。',
    '什么是磁场？磁感线的特点是什么？',
    '欧姆定律的内容是什么？写出公式。',
  ],
}

// 默认 mock 数据
const DEFAULT_MOCK = [
  '这是一道模拟生成的练习题，请仔细审题。',
  '根据已有知识点，尝试独立解答以下问题。',
  '结合所学方法，完成这道练习。',
]

// AI 出题页
export default function AIQuizPage() {
  const [selectedTag, setSelectedTag] = useState('')
  const [questionCount, setQuestionCount] = useState(3)
  const [questions, setQuestions] = useState<string[]>([])
  const [answers, setAnswers] = useState<Record<number, string>>({})
  const [generated, setGenerated] = useState(false)
  const [generating, setGenerating] = useState(false)

  // 可选标签
  const tagOptions = ['函数', '几何', '代数', '概率', '力学', '电磁']

  // 生成练习题（Mock 版本）
  const generateQuestions = async () => {
    setGenerating(true)
    // 模拟网络延迟
    await new Promise((resolve) => setTimeout(resolve, 1500))

    const pool = MOCK_QUESTIONS[selectedTag] || DEFAULT_MOCK
    const shuffled = [...pool].sort(() => Math.random() - 0.5)
    const selected = shuffled.slice(0, Math.min(questionCount, shuffled.length))

    // 如果 pool 不够，循环补充
    while (selected.length < questionCount) {
      selected.push(pool[selected.length % pool.length] + ` (变式 ${selected.length + 1})`)
    }

    setQuestions(selected)
    setAnswers({})
    setGenerated(true)
    setGenerating(false)
  }

  // TODO: 后端代理版本
  // 实际使用智谱 GLM API 时，应通过后端代理调用：
  // const generateQuestions = async () => {
  //   setGenerating(true)
  //   try {
  //     const res = await fetch('/api/ai-quiz', {
  //       method: 'POST',
  //       headers: { 'Content-Type': 'application/json' },
  //       body: JSON.stringify({ tag: selectedTag, count: questionCount }),
  //     })
  //     const data = await res.json()
  //     setQuestions(data.questions)
  //   } catch (err) {
  //     alert('生成失败，请重试')
  //   } finally {
  //     setGenerating(false)
  //   }
  // }

  return (
    <div className="max-w-2xl mx-auto">
      <h2 className="text-xl font-bold text-gray-800 mb-6">AI 智能出题</h2>

      {/* 配置区域 */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5 mb-6 space-y-4">
        {/* 选择标签 */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            选择知识点标签
          </label>
          <div className="flex flex-wrap gap-2">
            {tagOptions.map((tag) => (
              <button
                key={tag}
                onClick={() => setSelectedTag(tag)}
                className={`px-4 py-2 rounded-lg text-sm transition-colors ${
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

        {/* 选择数量 */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            生成数量
          </label>
          <div className="flex gap-2">
            {[3, 5, 10].map((count) => (
              <button
                key={count}
                onClick={() => setQuestionCount(count)}
                className={`px-5 py-2 rounded-lg text-sm transition-colors ${
                  questionCount === count
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                {count} 题
              </button>
            ))}
          </div>
        </div>

        {/* 生成按钮 */}
        <button
          onClick={generateQuestions}
          disabled={!selectedTag || generating}
          className="w-full bg-green-600 text-white py-2.5 rounded-lg text-sm font-medium hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          {generating ? (
            <span className="flex items-center justify-center gap-2">
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
              正在生成...
            </span>
          ) : (
            '生成同类题'
          )}
        </button>
      </div>

      {/* 练习题列表 */}
      {generated && questions.length > 0 && (
        <div className="space-y-4">
          <h3 className="text-sm font-medium text-gray-500">
            共生成 {questions.length} 道练习题
          </h3>
          {questions.map((q, index) => (
            <div
              key={index}
              className="bg-white rounded-xl shadow-sm border border-gray-100 p-5"
            >
              <div className="flex items-start gap-3">
                <span className="bg-blue-600 text-white text-xs w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                  {index + 1}
                </span>
                <div className="flex-1">
                  <p className="text-sm text-gray-800 leading-relaxed mb-3">{q}</p>
                  <textarea
                    value={answers[index] || ''}
                    onChange={(e) =>
                      setAnswers({ ...answers, [index]: e.target.value })
                    }
                    rows={3}
                    placeholder="在此输入你的答案..."
                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-y"
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
