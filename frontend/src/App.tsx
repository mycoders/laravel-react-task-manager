import { FormEvent, useCallback, useEffect, useMemo, useState } from 'react';

type Task = {
  id: number;
  title: string;
  description: string | null;
  completed: boolean;
};

const API_URL = import.meta.env.VITE_API_URL ?? 'http://127.0.0.1:8000/api';

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: { Accept: 'application/json', 'Content-Type': 'application/json', ...options.headers },
  });

  if (!response.ok) {
    const body = await response.json().catch(() => null);
    const validationMessage = body?.errors
      ? Object.values(body.errors).flat().join(' ')
      : body?.message;
    throw new Error(validationMessage || `Request failed (${response.status}).`);
  }

  if (response.status === 204) return undefined as T;
  return response.json() as Promise<T>;
}

export default function App() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [filter, setFilter] = useState<'all' | 'open' | 'done'>('all');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  const loadTasks = useCallback(async () => {
    try {
      setError('');
      const result = await request<{ data: Task[] }>('/tasks');
      setTasks(result.data);
    } catch (issue) {
      setError(issue instanceof Error ? issue.message : 'Could not load tasks.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadTasks();
  }, [loadTasks]);

  const visibleTasks = useMemo(
    () => tasks.filter((task) => filter === 'all' || (filter === 'done' ? task.completed : !task.completed)),
    [filter, tasks],
  );
  const remaining = tasks.filter((task) => !task.completed).length;

  async function addTask(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!title.trim()) return;

    try {
      setError('');
      const result = await request<{ data: Task }>('/tasks', {
        method: 'POST',
        body: JSON.stringify({ title: title.trim(), description: description.trim() || null }),
      });
      setTasks((current) => [result.data, ...current]);
      setTitle('');
      setDescription('');
    } catch (issue) {
      setError(issue instanceof Error ? issue.message : 'Could not create task.');
    }
  }

  async function toggleTask(task: Task) {
    try {
      setError('');
      const result = await request<{ data: Task }>(`/tasks/${task.id}`, {
        method: 'PATCH',
        body: JSON.stringify({ completed: !task.completed }),
      });
      setTasks((current) => current.map((item) => item.id === task.id ? result.data : item));
    } catch (issue) {
      setError(issue instanceof Error ? issue.message : 'Could not update task.');
    }
  }

  async function deleteTask(id: number) {
    try {
      setError('');
      await request<void>(`/tasks/${id}`, { method: 'DELETE' });
      setTasks((current) => current.filter((task) => task.id !== id));
    } catch (issue) {
      setError(issue instanceof Error ? issue.message : 'Could not delete task.');
    }
  }

  return (
    <main className="shell">
      <header className="hero">
        <p className="eyebrow">A small full-stack demo</p>
        <h1>Make room for<br /><span>what matters.</span></h1>
        <p className="intro">A focused task list powered by a Laravel API and a React interface.</p>
      </header>

      <section className="panel" aria-label="Task manager">
        <form className="task-form" onSubmit={addTask}>
          <label htmlFor="task-title">Add a task</label>
          <input id="task-title" value={title} onChange={(event) => setTitle(event.target.value)} placeholder="What needs doing?" maxLength={160} required />
          <div className="form-footer">
            <input aria-label="Optional task details" value={description} onChange={(event) => setDescription(event.target.value)} placeholder="Add a little detail (optional)" maxLength={2000} />
            <button type="submit">Add task <span aria-hidden="true">+</span></button>
          </div>
        </form>

        <div className="list-heading">
          <div><h2>Your list</h2><p>{remaining} left to do</p></div>
          <nav className="filters" aria-label="Filter tasks">
            {(['all', 'open', 'done'] as const).map((value) => (
              <button key={value} type="button" className={filter === value ? 'selected' : ''} onClick={() => setFilter(value)}>{value}</button>
            ))}
          </nav>
        </div>

        {error && <p className="error" role="alert">{error}</p>}
        {loading ? <p className="empty">Loading tasks…</p> : visibleTasks.length === 0 ? (
          <p className="empty">{tasks.length === 0 ? 'Your list is clear. Add your first task above.' : 'No tasks match this filter.'}</p>
        ) : (
          <ul className="task-list">
            {visibleTasks.map((task) => (
              <li key={task.id} className={task.completed ? 'task completed' : 'task'}>
                <button className="check" type="button" aria-label={task.completed ? `Mark ${task.title} as not done` : `Complete ${task.title}`} onClick={() => void toggleTask(task)}>{task.completed ? '✓' : ''}</button>
                <div className="task-copy"><span>{task.title}</span>{task.description && <small>{task.description}</small>}</div>
                <button className="delete" type="button" aria-label={`Delete ${task.title}`} onClick={() => void deleteTask(task.id)}>×</button>
              </li>
            ))}
          </ul>
        )}
      </section>
      <footer>Built with Laravel · React · TypeScript</footer>
    </main>
  );
}
