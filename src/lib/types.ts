// 错题记录类型
export interface WrongNote {
  id: string;
  user_id: string;
  subject: string;
  tags: string[];
  question_text: string;
  answer: string;
  explanation: string;
  difficulty: number; // 1-5
  mastery: '未掌握' | '已掌握';
  image_url: string | null;
  created_at: string;
}

// AI 出题练习类型
export interface Practice {
  id: string;
  user_id: string;
  tag: string;
  generated_questions: string;
  user_answers: string;
  created_at: string;
}

// 新建错题表单类型
export interface WrongNoteForm {
  subject: string;
  tags: string[];
  question_text: string;
  answer: string;
  explanation: string;
  difficulty: number;
}
