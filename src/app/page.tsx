'use client';

import { useEffect, useState } from 'react';

type Todo = {
  id: string;
  text: string;
  completed: boolean;
  createdAt: string;
};

export default function Home() {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [text, setText] = useState('');
  const [loading, setLoading] = useState(false);

  const load = async () => {
    const res = await fetch('/api/todos', { cache: 'no-store' });
    const data = await res.json();
    setTodos(data);
  };

  useEffect(() => {
    load();
  }, []);

  const addTodo = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim()) return;
    setLoading(true);
    try {
      const res = await fetch('/api/todos', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text }),
      });
      if (res.ok) {
        setText('');
        await load();
      }
    } finally {
      setLoading(false);
    }
  };

  const toggle = async (id: string) => {
    await fetch(`/api/todos/${id}`, { method: 'PATCH' });
    await load();
  };

  const remove = async (id: string) => {
    await fetch(`/api/todos/${id}`, { method: 'DELETE' });
    await load();
  };

  return (
    <main className="mx-auto max-w-2xl px-4 py-8">
      <h1 className="text-2xl font-semibold mb-6">To-do List</h1>

      <form onSubmit={addTodo} className="flex gap-2 mb-6">
        <input
          type="text"
          placeholder="Новое задание…"
          value={text}
          onChange={e => setText(e.target.value)}
          disabled={loading}
          className="flex-1 rounded-xl border border-gray-300 bg-white px-4 py-2 outline-none focus:border-gray-400"
        />
        <button
          disabled={loading || !text.trim()}
          className="rounded-xl bg-gray-900 text-white px-4 py-2 disabled:opacity-60"
        >
          Добавить
        </button>
      </form>

      <ul className="space-y-2">
        {todos.map(t => (
          <li
            key={t.id}
            className="flex items-center justify-between rounded-xl border border-gray-200 bg-white px-4 py-2"
          >
            <label className="flex items-center gap-3">
              <input
                type="checkbox"
                checked={t.completed}
                onChange={() => toggle(t.id)}
                className="size-4 accent-gray-900"
              />
              <span className={t.completed ? 'line-through text-gray-500' : ''}>
                {t.text}
              </span>
            </label>

            <button
              onClick={() => remove(t.id)}
              className="rounded-lg px-2 py-1 text-sm text-gray-600 hover:text-red-600"
              aria-label="Удалить задачу"
              title="Удалить"
            >
              ✕
            </button>
          </li>
        ))}
      </ul>

      {todos.length === 0 && (
        <p className="text-gray-500 text-center mt-6">Пока пусто</p>
      )}
    </main>
  );
}
