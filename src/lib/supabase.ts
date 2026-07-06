import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || ''
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || ''

// 如果配置了 Supabase，使用真实客户端；否则使用本地 Mock
export const supabase = supabaseUrl && supabaseAnonKey
  ? createClient(supabaseUrl, supabaseAnonKey)
  : createLocalMockClient()

// 本地 Mock 客户端（使用 localStorage）
function createLocalMockClient() {
  const currentUser = { id: 'local-user', email: 'local@demo.com' }

  const getNotes = (): any[] => {
    const data = localStorage.getItem('wrong_notes')
    return data ? JSON.parse(data) : []
  }

  const saveNotes = (notes: any[]) => {
    localStorage.setItem('wrong_notes', JSON.stringify(notes))
  }

  return {
    auth: {
      getSession: async () => ({ data: { session: { user: currentUser } }, error: null }),
      getUser: async () => ({ data: { user: currentUser }, error: null }),
      signUp: async ({ email, password: _pw }: any) => {
        currentUser.email = email
        return { data: { user: currentUser, session: { user: currentUser } }, error: null }
      },
      signInWithPassword: async ({ email, password: _pw }: any) => {
        currentUser.email = email
        return { data: { user: currentUser, session: { user: currentUser } }, error: null }
      },
      signOut: async () => ({ error: null }),
      onAuthStateChange: (callback: any) => {
        callback('SIGNED_IN', { user: currentUser })
        return { data: { subscription: { unsubscribe: () => {} } } }
      },
    },
    from: (table: string) => {
      if (table !== 'wrong_notes') {
        return {
          select: () => ({ data: [], error: null }),
          insert: () => ({ data: null, error: null }),
          update: () => ({ data: null, error: null }),
          delete: () => ({ data: null, error: null }),
        }
      }
      return {
        select: (_columns?: string) => ({
          eq: (col: string, val: any) => {
            const notes = getNotes().filter((n: any) => n[col] === val)
            return { data: notes, error: null }
          },
          order: (col: string, { ascending } = { ascending: false }) => {
            const notes = getNotes().sort((a: any, b: any) => {
              return ascending
                ? new Date(a[col]).getTime() - new Date(b[col]).getTime()
                : new Date(b[col]).getTime() - new Date(a[col]).getTime()
            })
            return { data: notes, error: null }
          },
          execute: async () => ({ data: getNotes(), error: null }),
        }),
        insert: (data: any[]) => {
          const notes = getNotes()
          const newNotes = data.map((item, i) => ({
            id: `local-${Date.now()}-${i}`,
            user_id: currentUser.id,
            created_at: new Date().toISOString(),
            ...item,
          }))
          saveNotes([...notes, ...newNotes])
          return { data: newNotes, error: null }
        },
        update: (data: any) => ({
          eq: (col: string, val: any) => {
            const notes = getNotes()
            const idx = notes.findIndex((n: any) => n[col] === val)
            if (idx >= 0) {
              notes[idx] = { ...notes[idx], ...data }
              saveNotes(notes)
            }
            return { data: notes[idx] || null, error: null }
          },
        }),
        delete: () => ({
          eq: (col: string, val: any) => {
            const notes = getNotes().filter((n: any) => n[col] !== val)
            saveNotes(notes)
            return { data: null, error: null }
          },
        }),
      }
    },
  } as any
}
