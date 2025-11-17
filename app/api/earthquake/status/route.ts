import { NextResponse } from 'next/server';
import { getActiveEarthquake } from '@/lib/simulator';

export async function GET() {
  const earthquake = getActiveEarthquake();
  return NextResponse.json(earthquake);
}
