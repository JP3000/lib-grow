import { NextResponse } from 'next/server';
import { freshStart } from '@/lib/growth';

export async function POST() {
  try {
    return NextResponse.json(await freshStart());
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : '操作失败' },
      { status: 400 },
    );
  }
}
