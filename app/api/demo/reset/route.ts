import { NextResponse } from 'next/server';
import { resetDemo } from '@/lib/growth';

export async function POST() {
  return NextResponse.json({ profile: resetDemo() });
}
