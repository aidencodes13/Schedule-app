import TaskForm from '../components/TaskForm';
import TaskList from '../components/TaskList';
import Link from 'next/link';

/**
 * Home page for AI Life OS. Presents a simple dashboard to add and
 * review tasks.  Additional modules such as schedules, routines and AI
 * suggestions can be added later.  Utilises client components for
 * interactive features.
 */
export default function Page() {
  return (
    <main className="max-w-2xl mx-auto py-8">
      <h1 className="text-3xl font-bold mb-6 text-center">AI Life OS Dashboard</h1>
      <div className="mb-8">
        <TaskForm />
      </div>
      <div>
        <TaskList />
      </div>
      <p className="text-center text-sm text-gray-500 mt-8">
        Need a generated schedule?{' '}
        <Link href="/schedule" className="text-indigo-600 hover:underline">
          Let the AI plan your week
        </Link>
      </p>
    </main>
  );
}