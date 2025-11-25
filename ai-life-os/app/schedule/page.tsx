"use client";
import { useState } from 'react';
import { supabase } from '../../lib/supabaseClient';

/**
 * Schedule page. Fetches existing tasks and calls the `/api/generateSchedule`
 * endpoint to receive an AI-generated weekly plan.  This demonstrates how
 * to integrate with an API route that calls OpenAI (or another LLM) to
 * create structured plans.
 */
export default function SchedulePage() {
  const [loading, setLoading] = useState(false);
  const [schedule, setSchedule] = useState<string>('');

  const generate = async () => {
    setLoading(true);
    try {
      // Fetch all tasks from supabase
      const { data: tasks, error } = await supabase.from('tasks').select('*');
      if (error) throw error;
      // Call our API route with tasks as payload
      const res = await fetch('/api/generateSchedule', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ tasks }),
      });
      const result = await res.json();
      setSchedule(result.schedule || 'No schedule generated.');
    } catch (err: any) {
      console.error('Error generating schedule', err);
      setSchedule('Failed to generate schedule.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="max-w-2xl mx-auto py-8">
      <h1 className="text-3xl font-bold mb-6 text-center">Weekly Schedule</h1>
      <button
        onClick={generate}
        disabled={loading}
        className="mb-4 px-4 py-2 bg-indigo-600 text-white rounded hover:bg-indigo-700"
      >
        {loading ? 'Generating...' : 'Generate Schedule'}
      </button>
      {schedule && (
        <pre className="white-space-pre-wrap bg-white p-4 rounded shadow-sm">
          {schedule}
        </pre>
      )}
    </main>
  );
}