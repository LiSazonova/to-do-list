import { deleteTodo, toggleTodo } from '@/lib/todos';
import { NextResponse } from 'next/server';

export const runtime = 'nodejs';

export async function PATCH(
  _req: Request,
  { params }: { params: { id: string } }
) {
  const updated = await toggleTodo(params.id);
  if (!updated) return NextResponse.json({ error: 'NOT_FOUND' }, { status: 404 });
  return NextResponse.json(updated);
}

export async function DELETE(
  _req: Request,
  { params }: { params: { id: string } }
) {
  const ok = await deleteTodo(params.id);
  if (!ok) return NextResponse.json({ error: 'NOT_FOUND' }, { status: 404 });
  return NextResponse.json({ ok: true });
}
