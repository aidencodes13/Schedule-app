"use client";
import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabaseClient';
import { Task } from '../types/task';

/**
 * Displays a list of tasks fetched from Supabase. Allows toggling completion
 * status and deleting tasks.  Real-time updates are achieved through
 * Supabase's `on` method, which subscribes to changes in the tasks table.
 */
export default function TaskList() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);

  // Fetch tasks from the database on mount
  useEffect(() => {
    const fetchTasks = async () => {
      const { data, error } = await supabase.from('tasks').select('*').order('created_at', { ascending: false });
      if (error) {
        console.error('Error fetching tasks', error);
      } else {
        setTasks(data as Task[]);
      }
      setLoading(false);
    };
    fetchTasks();

    // Subscribe to task changes
    const channel = supabase
      .channel('public:tasks')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'tasks' }, (payload) => {
        setTasks((current) => {
          switch (payload.eventType) {
            case 'INSERT':
              return [payload.new as Task, ...current];
            case 'UPDATE':
              return current.map((t) => (t.id === (payload.new as Task).id ? (payload.new as Task) : t));
            case 'DELETE':
              return current.filter((t) => t.id !== (payload.old as any).id);
            default:
              return current;
          }
        });
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const toggleComplete = async (task: Task) => {
    const { error } = await supabase
      .from('tasks')
      .update({ completed: !task.completed })
      .eq('id', task.id);
    if (error) {
      console.error('Error toggling task', error);
    }
  };

  const deleteTask = async (task: Task) => {
    const { error } = await supabase.from('tasks').delete().eq('id', task.id);
    if (error) {
      console.error('Error deleting task', error);
    }
  };

  if (loading) return <p className="p-4">Loading tasks...</p>;
  if (tasks.length === 0) return <p className="p-4">No tasks yet.</p>;

  return (
    <ul className="space-y-3 p-4">
      {tasks.map((task) => (
        <li
          key={task.id}
          className="flex items-center justify-between p-4 bg-white rounded-lg shadow-md"
        >
          <div className="flex items-center gap-3">
            <input
              type="checkbox"
              checked={!!task.completed}
              onChange={() => toggleComplete(task)}
              className="h-4 w-4 text-indigo-600 border-gray-300 rounded focus:ring-indigo-500"
            />
            <div>
              <p className={`font-medium ${task.completed ? 'line-through text-gray-400' : ''}`}>{task.title}</p>
              {task.description && <p className="text-sm text-gray-500">{task.description}</p>}
              {task.dueDate && <p className="text-xs text-gray-400">Due: {new Date(task.dueDate).toLocaleDateString()}</p>}
            </div>
          </div>
          <button
            onClick={() => deleteTask(task)}
            className="text-red-500 hover:text-red-700 text-sm"
          >
            Delete
          </button>
        </li>
      ))}
    </ul>
  );
}