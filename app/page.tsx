import { createClient } from '@/utils/supabase/server'
import { addTodo } from './actions'
import TodoBoard from '@/components/TodoBoard'
import { redirect } from 'next/navigation'

export default async function Home() {
  const supabase = await createClient()
  
  // Kiểm tra đăng nhập
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return redirect('/login')

  // Lấy dữ liệu từ Server (Server Side Rendering)
  const { data: todos } = await supabase.from('todos').select('*').order('created_at', { ascending: false })

  return (
    <main className="min-h-screen bg-gray-100 py-10 px-4">
      <div className="max-w-4xl mx-auto mb-8 text-center">
        <h1 className="text-4xl font-bold text-gray-800 mb-2">Quản Lý Công Việc 🚀</h1>
        <p className="text-gray-500">Xin chào, {user.email}</p>
      </div>

      {/* Form thêm mới */}
      <div className="max-w-4xl mx-auto mb-8 bg-white p-6 rounded-2xl shadow-sm">
        <form action={addTodo} className="flex flex-col md:flex-row gap-4">
          <input name="title" required placeholder="Hôm nay bạn cần làm gì?" className="flex-1 p-3 border rounded-xl outline-none focus:ring-2 focus:ring-blue-500" />
          <input name="due_date" type="date" className="p-3 border rounded-xl outline-none" />
          <button className="bg-blue-600 text-white px-8 py-3 rounded-xl font-bold hover:bg-blue-700 transition shadow-lg shadow-blue-200">
            Thêm Ngay
          </button>
        </form>
      </div>

      {/* Khu vực hiển thị danh sách */}
      <TodoBoard initialTodos={todos || []} />
    </main>
  )
}