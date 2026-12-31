import { auth } from "@/utils/auth";
import { loadConfig } from "@/utils/config";
import { db } from "@/utils/db";
import { paperTable, staffTable } from "@/utils/schema/main";
import { eq } from "drizzle-orm";
import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  const session = await auth.api.getSession({ headers: req.headers });
  if (!session) return NextResponse.json({ error: "unauthorized", message: "You aren't authenticated! Please pass your auth cookies." }, { status: 401 });
  let body;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "malformed", message: "Your request body isn't properly formatted JSON!" }, { status: 400 });
  }
  const config = await loadConfig();
  if (!body.name || (body.name as string).trim().length < 1) return NextResponse.json({ error: "invalid_name", message: "Your name attribute is missing/invalid!" }, { status: 400 });
  if ((body.name as string).trim().length > config.lengthLimits.titles) return NextResponse.json({ error: "name_too_large", message: `Your name is too long! It can be a maximum of ${config.lengthLimits.titles} characters, you are using ${(body.name as string).trim().length}.` }, { status: 422 });
  if (!config.features.createPapers) return NextResponse.json({ error: "creation_disabled", message: "New papers cannot be created." });
  if (session.user.readOnly) return NextResponse.json({ error: "read_only", message: "Your account was made read-only by a global admin, and thus cannot do this." }, { status: 403 });
  const result = await db.insert(paperTable).values({ name: body.name as string, creator: session.user.id }).returning({ id: paperTable.id });
  await db.insert(staffTable).values({ userID: session.user.id, paperID: result[0].id, role: "manager" });
  return NextResponse.json({ id: result[0].id });
}

export async function PATCH(req: NextRequest) {
  const session = await auth.api.getSession({ headers: req.headers });
  if (!session) return NextResponse.json({ error: "unauthorized", message: "You aren't authenticated! Please pass your auth cookies." }, { status: 401 });
  let body;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "malformed", message: "Your request body isn't properly formatted JSON!" }, { status: 400 });
  }
  if (!body.paperID || Number.isNaN(parseInt(body.paperID))) return NextResponse.json({ error: "invalid_paper", message: "Your paper ID is missing/invalid!" }, { status: 400 });
  const paper = await db.query.paperTable.findFirst({ where: { id: parseInt(body.paperID) }, with: { staff: true } });
  if (!paper || !paper.staff.find((e) => e.userID === session.user.id)) return NextResponse.json({ error: "not_found", message: "Either that paper ID doesn't exist, or you don't have permission to access it." }, { status: 404 });
  if (paper.staff.find((e) => e.userID === session.user.id)!.role !== "manager") return NextResponse.json({ error: "no_permission", message: "You don't have permission on this paper to do this." }, { status: 403 });
  if (session.user.readOnly) return NextResponse.json({ error: "read_only", message: "Your account was made read-only by a global admin, and thus cannot do this." }, { status: 403 });
  if (paper.frozen) return NextResponse.json({ error: "frozen", message: "This paper was frozen by a global admin, and thus you cannot do this." }, { status: 403 });
  const changes = { name: (body.name && (body.name as string).trim().length >= 1) ? (body.name as string).trim() : undefined };
  await db.update(paperTable).set(changes).where(eq(paperTable.id, paper.id));
  return NextResponse.json({ success: true });
}