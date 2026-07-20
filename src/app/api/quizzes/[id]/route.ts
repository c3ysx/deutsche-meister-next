import { NextResponse } from 'next/server';
import path from 'path';
import fs from 'fs';

export async function GET(request: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;

  try {
    const dataPath = path.join(process.cwd(), 'src', 'data', 'quizzes', 'quizzes.json');
    const fileContents = fs.readFileSync(dataPath, 'utf8');
    const quizzes = JSON.parse(fileContents);

    const quiz = quizzes.find((q: { id: string }) => q.id === id);

    if (!quiz) {
      return NextResponse.json({ error: 'Quiz not found' }, { status: 404 });
    }

    return NextResponse.json({ quiz });
  } catch (error) {
    console.error(`Error reading quiz ${id}:`, error);
    return NextResponse.json({ error: 'Failed to load quiz data' }, { status: 500 });
  }
}
