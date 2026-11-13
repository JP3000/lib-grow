import { NextResponse } from 'next/server';
import { jumpToStage } from '@/lib/growth';

export async function POST(request: Request) {
  try {
    const body = (await request.json().catch(() => ({}))) as { stageIndex?: unknown };
    const stageIndex = Number(body.stageIndex);
    if (!Number.isInteger(stageIndex) || stageIndex < 0) {
      return NextResponse.json({ error: '阶段参数无效' }, { status: 400 });
    }
    return NextResponse.json(await jumpToStage(stageIndex));
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : '操作失败' },
      { status: 400 },
    );
  }
}
