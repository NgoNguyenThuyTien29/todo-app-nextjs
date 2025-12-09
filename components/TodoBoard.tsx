'use client'
import { useState } from 'react'
import { format } from 'date-fns'
import { Calendar, Trash2, CheckCircle, Circle, Search, Filter } from 'lucide-react'
import { toggleTodo, deleteTodo } from '@/app/actions'

export default function TodoBoard({ initialTodos }: { initialTodos: any[] }) {
  const [todos, setTodos] = useState(initialTodos)
  const [filter, setFilter] = useState('all') // all, active, completed
  const [search, setSearch] = useState('')
  const [sort, setSort] = useState('newest') // newest, deadline

  // Xử lý Optimistic UI (Cập nhật giao diện ngay lập tức trước khi server phản hồi)
  const handleToggle = async (id: number, currentStatus: boolean) => {
    setTodos(prev => prev.map(t => t.id === id ? { ...t, is_complete: !currentStatus } : t))
    await toggleTodo(id, !currentStatus)
  }

  const handleDelete = async (id: number) => {
    setTodos(prev => prev.filter(t => t.id !== id))
    await deleteTodo(id)
  }

  // Logic Lọc & Tìm kiếm & Sắp xếp
  const filteredTodos = todos
    .filter(t => {
      const matchSearch = t.title.toLowerCase().includes(search.toLowerCase())
      const matchFilter = filter === 'all' 
        ? true 
        : filter === 'completed' ? t.is_complete : !t.is_complete
      return matchSearch && matchFilter
    })
    .sort((a, b) => {
      if (sort === 'deadline') {
        return new Date(a.due_date || '2099-12-31').getTime() - new Date(b.due_date || '2099-12-31').getTime()
      }
      return new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
    })

  return (
    <div className="w-full max-w-4xl mx-auto p-6 bg-white rounded-2xl shadow-xl">
      {/* Control Bar */}
      <div className="flex flex-col md:flex-row gap-4 mb-8 justify-between">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-3 text-gray-400 w-5 h-5" />
          <input 
            type="text" 
            placeholder="Tìm kiếm công việc..." 
            className="w-full pl-10 pr-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="flex gap-2">
          <select 
            className="p-2 border rounded-lg bg-gray-50 text-sm font-medium"
            onChange={(e) => setFilter(e.target.value)}
          >
            <option value="all">Tất cả</option>
            <option value="active">Đang làm</option>
            <option value="completed">Đã xong</option>
          </select>
          <select 
            className="p-2 border rounded-lg bg-gray-50 text-sm font-medium"
            onChange={(e) => setSort(e.target.value)}
          >
            <option value="newest">Mới nhất</option>
            <option value="deadline">Hạn chót</option>
          </select>
        </div>
      </div>

      {/* Todo List */}
      <div className="space-y-3">
        {filteredTodos.map((todo) => (
          <div key={todo.id} className={`flex items-center justify-between p-4 rounded-xl border transition-all ${todo.is_complete ? 'bg-gray-50 opacity-60' : 'bg-white hover:shadow-md'}`}>
            <div className="flex items-center gap-4 flex-1">
              <button onClick={() => handleToggle(todo.id, todo.is_complete)}>
                {todo.is_complete ? <CheckCircle className="text-green-500 w-6 h-6" /> : <Circle className="text-gray-300 w-6 h-6 hover:text-blue-500" />}
              </button>
              <div>
                <h3 className={`font-semibold ${todo.is_complete ? 'line-through text-gray-500' : 'text-gray-800'}`}>
                  {todo.title}
                </h3>
                {todo.due_date && (
                  <div className="flex items-center gap-1 text-xs text-red-500 mt-1">
                    <Calendar className="w-3 h-3" />
                    {format(new Date(todo.due_date), 'dd/MM/yyyy')}
                  </div>
                )}
              </div>
            </div>
            <button onClick={() => handleDelete(todo.id)} className="p-2 hover:bg-red-50 rounded-full text-gray-400 hover:text-red-500 transition">
              <Trash2 className="w-5 h-5" />
            </button>
          </div>
        ))}
        {filteredTodos.length === 0 && <p className="text-center text-gray-400 py-8">Không tìm thấy công việc nào.</p>}
      </div>
    </div>
  )
}