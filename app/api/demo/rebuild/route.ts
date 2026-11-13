import { NextResponse } from 'next/server';
import { rebuildFromLedger } from '@/lib/growth';

export async function POST() {
  const result = await rebuildFromLedger();
  return NextResponse.json({
    profile: result.profile,
    total: result.total,
    unlocked: result.unlocked,
  });
}
