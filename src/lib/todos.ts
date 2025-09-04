import { promises as fs } from 'fs';
import path from 'path';
import { randomUUID } from 'crypto';

export type Todo = {
    id: string;
    text: string;
    completed: boolean;
    createdAt: string; // ISO
};

const DATA_DIR = path.join(process.cwd(), 'data');
const DATA_FILE = path.join(DATA_DIR, 'todos.json');

// Гарантируем наличие каталога
async function ensureDir() {
    await fs.mkdir(DATA_DIR, { recursive: true });
}

export async function readTodos(): Promise<Todo[]> {
    try {
        const raw = await fs.readFile(DATA_FILE, 'utf8');
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return parsed as Todo[];
        return [];
    } catch (e: any) {
        if (e.code === 'ENOENT') return []; // файла ещё нет
        throw e;
    }
}

export async function writeTodos(todos: Todo[]) {
    await ensureDir();
    const tmp = DATA_FILE + '.tmp';
    await fs.writeFile(tmp, JSON.stringify(todos, null, 2), 'utf8');
    await fs.rename(tmp, DATA_FILE); // атомарная запись
}

export async function addTodo(text: string): Promise<Todo> {
    const todos = await readTodos();
    const todo: Todo = {
        id: randomUUID(),
        text: text.trim(),
        completed: false,
        createdAt: new Date().toISOString(),
    };
    todos.unshift(todo); // последние — сверху
    await writeTodos(todos);
    return todo;
}

export async function toggleTodo(id: string): Promise<Todo | null> {
    const todos = await readTodos();
    const i = todos.findIndex((t) => t.id === id);
    if (i === -1) return null;
    todos[i].completed = !todos[i].completed;
    await writeTodos(todos);
    return todos[i];
}

export async function deleteTodo(id: string): Promise<boolean> {
    const todos = await readTodos();
    const next = todos.filter((t) => t.id !== id);
    if (next.length === todos.length) return false;
    await writeTodos(next);
    return true;
}
