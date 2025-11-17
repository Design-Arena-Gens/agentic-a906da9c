import { NextResponse } from 'next/server';
import { triggerEarthquake } from '@/lib/simulator';

export async function POST() {
  const earthquake = triggerEarthquake();
  return NextResponse.json(earthquake);
}
