import { FieldValue } from "firebase-admin/firestore";
import { NextResponse } from "next/server";
import { db } from "@/lib/firebase";
import { shoes } from "@/lib/shoes";

const COLLECTION = "shoe_ratings";
const STAT_KEYS = ["edging", "sensitivity", "hooking", "comfort"] as const;
type StatKey = (typeof STAT_KEYS)[number];

const shoeIds = new Set(shoes.map((s) => s.id));

type Aggregate = {
  votes: number;
  averages: Record<StatKey, number | null>;
};

function toAggregate(data: FirebaseFirestore.DocumentData | undefined): Aggregate {
  const votes = data?.votes ?? 0;
  const averages = STAT_KEYS.reduce(
    (acc, key) => {
      const sum = data?.[`${key}_sum`] ?? 0;
      acc[key] = votes > 0 ? Math.round(sum / votes) : null;
      return acc;
    },
    {} as Record<StatKey, number | null>,
  );
  return { votes, averages };
}

// GET /api/ratings -> aggregates keyed by shoe id, for every known shoe.
export async function GET() {
  try {
    const snapshot = await db.collection(COLLECTION).get();
    const byId = new Map(snapshot.docs.map((doc) => [doc.id, doc.data()]));

    const result: Record<string, Aggregate> = {};
    for (const shoe of shoes) {
      result[shoe.id] = toAggregate(byId.get(shoe.id));
    }
    return NextResponse.json(result);
  } catch (error) {
    console.error("Failed to read ratings", error);
    return NextResponse.json({ error: "Failed to read ratings" }, { status: 500 });
  }
}

function isValidScore(value: unknown): value is number {
  return typeof value === "number" && Number.isInteger(value) && value >= 0 && value <= 100;
}

// POST /api/ratings -> record one vote, atomically averaged into the aggregate.
export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const { shoeId, ratings } = (body ?? {}) as {
    shoeId?: string;
    ratings?: Record<string, unknown>;
  };

  if (!shoeId || !shoeIds.has(shoeId)) {
    return NextResponse.json({ error: "Unknown shoeId" }, { status: 400 });
  }
  if (!ratings || STAT_KEYS.some((key) => !isValidScore(ratings[key]))) {
    return NextResponse.json(
      { error: "Each of edging, sensitivity, hooking, comfort must be an integer 0-100" },
      { status: 400 },
    );
  }

  try {
    const shoe = shoes.find((s) => s.id === shoeId)!;
    const docRef = db.collection(COLLECTION).doc(shoeId);
    const update: Record<string, FirebaseFirestore.FieldValue | string> = {
      name: shoe.name,
      votes: FieldValue.increment(1),
    };
    for (const key of STAT_KEYS) {
      update[`${key}_sum`] = FieldValue.increment(ratings[key] as number);
    }
    await docRef.set(update, { merge: true });

    const fresh = await docRef.get();
    return NextResponse.json(toAggregate(fresh.data()));
  } catch (error) {
    console.error("Failed to record vote", error);
    return NextResponse.json({ error: "Failed to record vote" }, { status: 500 });
  }
}
