// File: app/actions.ts
'use server'
import { createClient } from '@/utils/supabase/server'
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'

// --- 1. Hàm Đăng Nhập (Đã sửa để hết lỗi đỏ) ---
export async function login(formData: FormData) {
  const supabase = await createClient()
  const email = formData.get('email') as string
  const password = formData.get('password') as string
  
  const { error } = await supabase.auth.signInWithPassword({ email, password })
  
  if (error) {
    console.log("Lỗi đăng nhập:", error.message) // Chỉ in lỗi ra console server để xem
    return // Quan trọng: Không return object { error } nữa để chiều lòng TypeScript
  }
  
  revalidatePath('/')
  redirect('/')
}

// --- 2. Hàm Đăng Ký (Đã sửa để hết lỗi đỏ) ---
export async function signup(formData: FormData) {
  const supabase = await createClient()
  const email = formData.get('email') as string
  const password = formData.get('password') as string
  
  const { error } = await supabase.auth.signUp({ 
    email, 
    password,
    options: {
      emailRedirectTo: `${process.env.NEXT_PUBLIC_SUPABASE_URL}/auth/callback`,
    } 
  })

  if (error) {
    console.log("Lỗi đăng ký:", error.message)
    return // Quan trọng: Không return object
  }
  
  revalidatePath('/')
  redirect('/')
}

// --- 3. Các hàm Todo (Giữ nguyên) ---
export async function addTodo(formData: FormData) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return

  const title = formData.get('title') as string
  const due_date = formData.get('due_date') as string

  await supabase.from('todos').insert({
    title,
    user_id: user.id,
    due_date: due_date ? new Date(due_date).toISOString() : null
  })
  revalidatePath('/')
}

export async function toggleTodo(id: number, is_complete: boolean) {
  const supabase = await createClient()
  await supabase.from('todos').update({ is_complete }).eq('id', id)
  revalidatePath('/')
}

export async function deleteTodo(id: number) {
  const supabase = await createClient()
  await supabase.from('todos').delete().eq('id', id)
  revalidatePath('/')
}