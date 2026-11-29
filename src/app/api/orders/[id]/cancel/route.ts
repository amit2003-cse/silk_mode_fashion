import { NextResponse } from "next/server";

export async function POST() {
  return NextResponse.json(
    { error: "Orders once placed cannot be cancelled." },
    { status: 403 }
  );
}
