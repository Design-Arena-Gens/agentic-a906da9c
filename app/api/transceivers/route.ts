import { NextResponse } from 'next/server';
import { getTransceiverData } from '@/lib/simulator';

export async function GET() {
  const data = getTransceiverData();
  return NextResponse.json(data);
}
