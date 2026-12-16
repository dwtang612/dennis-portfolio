import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { connectMongo, isMongoConfigured } from "@/lib/mongodb";

export const runtime = "nodejs";
// Never cache: the whole point is that each call reaches the database.
export const dynamic = "force-dynamic";

// Called once a day by Vercel Cron (see vercel.json). Atlas pauses a free
// M0 cluster after a long stretch with no connections, and real visitors
// never connect: the public pages are static, so only a contact submission
// or the admin dashboard touches the database. A daily ping keeps the
// cluster awake.
//
// Vercel sends `Authorization: Bearer <CRON_SECRET>` with cron requests
// when that variable is set. Anything without it is refused, so strangers
// cannot use this route to hammer the database.

function authorized(header: string | null) {
  const secret = process.env.CRON_SECRET;
  if (!secret || !header) return false;
  // Wrapped in Uint8Array, as in lib/admin_auth.ts: current @types/node
  // will not pass a Buffer straight to timingSafeEqual.
  const expected = new Uint8Array(Buffer.from(`Bearer ${secret}`));
  const given = new Uint8Array(Buffer.from(header));
  return given.length === expected.length && crypto.timingSafeEqual(given, expected);
}

export async function GET(req: Request) {
  if (!authorized(req.headers.get("authorization"))) {
    return NextResponse.json({ ok: false }, { status: 401 });
  }

  if (!isMongoConfigured()) {
    return NextResponse.json(
      { ok: false, error: "MONGODB_URI is not set on this deployment." },
      { status: 503 },
    );
  }

  try {
    const mongoose = await connectMongo();
    const db = mongoose.connection.db;
    if (!db) throw new Error("Connected, but no database handle.");
    await db.admin().ping();
    return NextResponse.json({ ok: true, pingedAt: new Date().toISOString() });
  } catch (err) {
    // A failure here shows up as a failed run in the Vercel cron log, which
    // is the early warning that the cluster has paused or the URI is wrong.
    console.error("keep_alive ping failed", err);
    return NextResponse.json({ ok: false, error: "Database ping failed." }, { status: 500 });
  }
}
