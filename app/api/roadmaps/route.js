import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import Roadmap from '@/models/Roadmap';

export async function GET() {
  await dbConnect();
  const items = await Roadmap.find({}).sort({ createdAt: 1 });
  return NextResponse.json(items);
}

export async function POST(req) {
  await dbConnect();
  const body = await req.json();
  const item = await Roadmap.create(body);
  return NextResponse.json(item, { status: 201 });
}
