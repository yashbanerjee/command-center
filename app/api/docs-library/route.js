import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import DocLibrary from '@/models/DocLibrary';

export async function GET() {
  await dbConnect();
  const items = await DocLibrary.find({}).sort({ category: 1, createdAt: 1 });
  return NextResponse.json(items);
}

export async function POST(req) {
  await dbConnect();
  const body = await req.json();
  const item = await DocLibrary.create(body);
  return NextResponse.json(item, { status: 201 });
}
