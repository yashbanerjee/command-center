import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import Doc from '@/models/Doc';

export async function GET() {
  await dbConnect();
  const items = await Doc.find({}).sort({ createdAt: 1 });
  return NextResponse.json(items);
}

export async function POST(req) {
  await dbConnect();
  const body = await req.json();
  const item = await Doc.create(body);
  return NextResponse.json(item, { status: 201 });
}
