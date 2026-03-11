import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import Roadmap from '@/models/Roadmap';
import Feature from '@/models/Feature';
import Task from '@/models/Task';
import Doc from '@/models/Doc';
import Decision from '@/models/Decision';
import { seedRoadmap, seedFeatures, seedTasks, seedDocs, seedDecisions } from '@/lib/seed';

export async function POST() {
  await dbConnect();
  await Promise.all([
    Roadmap.deleteMany({}),
    Feature.deleteMany({}),
    Task.deleteMany({}),
    Doc.deleteMany({}),
    Decision.deleteMany({}),
  ]);
  await Promise.all([
    Roadmap.insertMany(seedRoadmap),
    Feature.insertMany(seedFeatures),
    Task.insertMany(seedTasks),
    Doc.insertMany(seedDocs),
    Decision.insertMany(seedDecisions),
  ]);
  return NextResponse.json({ ok: true, message: 'Database seeded successfully' });
}
