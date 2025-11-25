import { NextResponse } from 'next/server';
import { OpenAI } from 'openai';

/**
 * API route for generating a schedule using an LLM. The route accepts a
 * JSON payload containing an array of tasks and returns a structured
 * schedule.  To keep this example self-contained, the OpenAI API key
 * is read from an environment variable (`OPENAI_API_KEY`) which you
 * should define in `.env.local`.
 */
export async function POST(request: Request) {
  try {
    const { tasks } = await request.json();
    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) {
      return NextResponse.json({ error: 'OpenAI API key not configured' }, { status: 500 });
    }
    const openai = new OpenAI({ apiKey });
    // Compose a prompt based on tasks
    const taskList = tasks
      .map((t: any, idx: number) => `${idx + 1}. ${t.title}${t.dueDate ? ` (due ${t.dueDate})` : ''}`)
      .join('\n');
    const prompt = `You are a helpful productivity assistant. Given the following tasks:\n${taskList}\nPlan a weekly schedule for a teenager to complete these tasks while balancing school and rest. Respond with a day-by-day plan.`;

    const completion = await openai.chat.completions.create({
      model: 'gpt-4o',
      messages: [
        { role: 'system', content: 'You are a scheduling assistant.' },
        { role: 'user', content: prompt },
      ],
      temperature: 0.7,
      max_tokens: 400,
    });
    const schedule = completion.choices[0].message.content;
    return NextResponse.json({ schedule });
  } catch (err: any) {
    console.error(err);
    return NextResponse.json({ error: 'Failed to generate schedule' }, { status: 500 });
  }
}