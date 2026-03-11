import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import DocLibrary from '@/models/DocLibrary';

export async function PUT(req, { params }) {
  await dbConnect();
  const body = await req.json();
  const item = await DocLibrary.findByIdAndUpdate(params.id, body, { new: true });
  return NextResponse.json(item);
}

export async function DELETE(req, { params }) {
  await dbConnect();
  await DocLibrary.findByIdAndDelete(params.id);
  return NextResponse.json({ ok: true });
}
