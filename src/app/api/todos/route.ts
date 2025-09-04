import { addTodo, readTodos } from '@/lib/todos';
import { NextResponse } from 'next/server';

export const runtime = 'nodejs'; // нужен доступ к FS

export async function GET() {
  const todos = await readTodos();
  return NextResponse.json(todos);
}

export async function POST(req: Request) {
  try {
    const { text } = await req.json();
    if (!text || typeof text !== 'string' || !text.trim()) {
      return NextResponse.json({ error: 'TEXT_REQUIRED' }, { status: 400 });
    }
    const todo = await addTodo(text);
    return NextResponse.json(todo, { status: 201 });
  } catch {
    return NextResponse.json({ error: 'BAD_REQUEST' }, { status: 400 });
  }
}
