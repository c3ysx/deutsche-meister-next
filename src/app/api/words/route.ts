import { NextResponse } from 'next/server';
import path from 'path';
import fs from 'fs';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const page = parseInt(searchParams.get('page') || '1');
  const limit = parseInt(searchParams.get('limit') || '50');
  const category = searchParams.get('category');
  const level = searchParams.get('level');
  const search = searchParams.get('search');

  try {
    const dataPath = path.join(process.cwd(), 'src', 'data', 'vocabulary', 'words.json');
    const fileContents = fs.readFileSync(dataPath, 'utf8');
    let words = JSON.parse(fileContents);

    // Filtering
    if (category) words = words.filter((w: { category: string }) => w.category === category);
    if (level) words = words.filter((w: { level: string }) => w.level === level);
    if (search) {
      const s = search.toLowerCase();
      words = words.filter((w: { de: string, tr: string }) => w.de.toLowerCase().includes(s) || w.tr.toLowerCase().includes(s));
    }

    // Pagination
    const total = words.length;
    const totalPages = Math.ceil(total / limit);
    const start = (page - 1) * limit;
    const end = start + limit;
    const paginatedWords = words.slice(start, end);

    return NextResponse.json({
      words: paginatedWords,
      pagination: {
        page,
        limit,
        total,
        totalPages
      }
    });
  } catch (error) {
    console.error('Error reading words:', error);
    return NextResponse.json({ error: 'Failed to load vocabulary data' }, { status: 500 });
  }
}
