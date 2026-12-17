import { randomUUID } from "node:crypto";
import { Prisma } from "@prisma/client";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { NextResponse } from "next/server";

export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  const logs = await db.weightLog.findMany({
    where: { petId: id, pet: { userId: session.user.id } },
    orderBy: { date: "asc" },
  });

  return NextResponse.json({ logs });
}

function parseNumber(value: unknown): number | undefined {
  if (typeof value === "number") return Number.isFinite(value) ? value : undefined;
  if (typeof value !== "string" || !/^[+-]?(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?$/.test(value.trim())) {
    return undefined;
  }
  const result = Number(value);
  return Number.isFinite(result) ? result : undefined;
}

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  const userId = session?.user?.id;
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  let data: unknown;
  try {
    data = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }
  if (!data || typeof data !== "object" || Array.isArray(data)) {
    return NextResponse.json({ error: "Invalid weight entry" }, { status: 400 });
  }

  const input = data as Record<string, unknown>;
  const weightLbs = parseNumber(input.weightLbs);
  const bcsScore = input.bcsScore == null ? null : parseNumber(input.bcsScore);
  const date = input.date == null ? new Date() : typeof input.date === "string" ? new Date(input.date) : null;
  const notes = input.notes ?? null;
  if (weightLbs === undefined || weightLbs <= 0 ||
      (bcsScore !== null && (bcsScore === undefined || !Number.isInteger(bcsScore) || bcsScore < 1 || bcsScore > 9)) ||
      !date || !Number.isFinite(date.getTime()) ||
      (notes !== null && typeof notes !== "string")) {
    return NextResponse.json({ error: "Invalid weight entry" }, { status: 400 });
  }

  const { id } = await params;
  const logId = randomUUID();
  try {
    // The owner-scoped parent update and child creation succeed or roll back together.
    const pet = await db.pet.update({
      where: { id, userId },
      data: {
        weightLbs,
        weightLogs: { create: { id: logId, weightLbs, bcsScore, notes, date } },
      },
      select: { weightLogs: { where: { id: logId } } },
    });
    return NextResponse.json({ log: pet.weightLogs[0] });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2025") {
      return NextResponse.json({ error: "Pet not found" }, { status: 404 });
    }
    return NextResponse.json({ error: "Could not save weight" }, { status: 500 });
  }
}
