import { auth } from "@/utils/auth";
import { db } from "@/utils/db";
import { paperTable } from "@/utils/schema/main";
import { eq } from "drizzle-orm";
import { NextRequest, NextResponse } from "next/server";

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
  if (session.user.role !== "admin") return NextResponse.json({ error: "no_permission", message: "You don't have permission to do this." }, { status: 403 });
  const paper = await db.query.paperTable.findFirst({ where: { id: parseInt(body.paperID) }, with: { staff: true } });
  if (!paper) return NextResponse.json({ error: "not_found", message: "That paper ID doesn't exist." }, { status: 404 });
  const changes = { name: (body.name && (body.name as string).trim().length >= 1) ? (body.name as string).trim() : undefined, frozen: (body.frozen !== undefined && (body.frozen === true || body.frozen === false) ? body.frozen as boolean : undefined) };
  await db.update(paperTable).set(changes).where(eq(paperTable.id, paper.id));
  return NextResponse.json({ success: true });
}

export async function DELETE(req: NextRequest) {
  const session = await auth.api.getSession({ headers: req.headers });
  if (!session) return NextResponse.json({ error: "unauthorized", message: "You aren't authenticated! Please pass your auth cookies." }, { status: 401 });
  let body;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "malformed", message: "Your request body isn't properly formatted JSON!" }, { status: 400 });
  }
  if (!body.paperID || Number.isNaN(parseInt(body.paperID))) return NextResponse.json({ error: "invalid_paper", message: "Your paper ID is missing/invalid!" }, { status: 400 });
  if (session.user.role !== "admin") return NextResponse.json({ error: "no_permission", message: "You don't have permission to do this." }, { status: 403 });
  const paper = await db.query.paperTable.findFirst({ where: { id: parseInt(body.paperID) } });
  if (!paper) return NextResponse.json({ error: "not_found", message: "That paper ID doesn't exist." }, { status: 404 });
  await db.delete(paperTable).where(eq(paperTable.id, paper.id));
  return NextResponse.json({ success: true });
}