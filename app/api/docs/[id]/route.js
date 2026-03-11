import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import Doc from '@/models/Doc';

export async function PUT(req, { params }) {
  await dbConnect();
  const body = await req.json();
  const item = await Doc.findByIdAndUpdate(params.id, body, { new: true });
  if (!item) return NextResponse.json({ error: 'Not found' }, { status: 404 });
  return NextResponse.json(item);
}

export async function DELETE(req, { params }) {
  await dbConnect();
  await Doc.findByIdAndDelete(params.id);
  return NextResponse.json({ ok: true });
}
