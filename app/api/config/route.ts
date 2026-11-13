import { NextResponse } from 'next/server';
import { getConfig, updateConfig } from '@/lib/growth';

export const dynamic = 'force-dynamic';

export async function GET() {
  return NextResponse.json(getConfig());
}

export async function PUT(request: Request) {
  try {
    const body = await request.json();
    const profile = await updateConfig(body);
    return NextResponse.json({ ok: true, profile });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : '配置无效' },
      { status: 400 },
    );
  }
}
