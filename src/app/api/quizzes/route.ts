import { NextResponse } from 'next/server';
import path from 'path';
import fs from 'fs';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const page = parseInt(searchParams.get('page') || '1');
  const limit = parseInt(searchParams.get('limit') || '10');
  const level = searchParams.get('level');

  try {
    const dataPath = path.join(process.cwd(), 'src', 'data', 'quizzes', 'quizzes.json');
    const fileContents = fs.readFileSync(dataPath, 'utf8');
    let quizzes = JSON.parse(fileContents);

    // Filtering
    if (level) quizzes = quizzes.filter((q: { level: string }) => q.level === level);

    // Pagination
    const total = quizzes.length;
    const totalPages = Math.ceil(total / limit);
    const start = (page - 1) * limit;
    const end = start + limit;
    const paginatedQuizzes = quizzes.slice(start, end);

    return NextResponse.json({
      quizzes: paginatedQuizzes,
      pagination: {
        page,
        limit,
        total,
        totalPages
      }
    });
  } catch (error) {
    console.error('Error reading quizzes:', error);
    return NextResponse.json({ error: 'Failed to load quizzes data' }, { status: 500 });
  }
}
