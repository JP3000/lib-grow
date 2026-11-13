import { NextResponse } from 'next/server';
import { applyAction } from '@/lib/growth';
import type { ActionType } from '@/lib/types';

const TYPES: ActionType[] = ['enter', 'borrow', 'seat', 'event'];

export async function POST(request: Request) {
  try {
    const body = (await request.json().catch(() => ({}))) as { type?: string };
    if (!body.type || !TYPES.includes(body.type as ActionType)) {
      return NextResponse.json({ error: '未知的行为类型' }, { status: 400 });
    }
    return NextResponse.json(await applyAction(body.type as ActionType));
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : '操作失败' },
      { status: 400 },
    );
  }
}
