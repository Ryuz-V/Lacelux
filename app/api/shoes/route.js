import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import Shoe from '@/src/models/Shoe';

export async function GET() {
  try {
    await connectDB();
    const shoes = await Shoe.find().lean();
    return NextResponse.json(shoes);
  } catch (error) {
    console.error('Error mengambil data sepatu:', error);
    return NextResponse.json({ message: 'Error mengambil data' }, { status: 500 });
  }
}

