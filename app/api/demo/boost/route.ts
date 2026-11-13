import { NextResponse } from 'next/server';
import { applyBoost } from '@/lib/growth';

export async function POST(request: Request) {
  try {
    const body = (await request.json().catch(() => ({}))) as { amount?: unknown };
    const amount = Number(body.amount);
    if (!Number.isFinite(amount) || amount <= 0) {
      return NextResponse.json({ error: '加速值无效' }, { status: 400 });
    }
    return NextResponse.json(await applyBoost(amount));
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : '操作失败' },
      { status: 400 },
    );
  }
}
