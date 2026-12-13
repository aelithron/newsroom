import { auth } from "@/utils/auth";
import { loadConfig } from "@/utils/config";
import { db } from "@/utils/db";
import { inviteTable, staffTable } from "@/utils/schema/main";
import { and, eq } from "drizzle-orm";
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
  if (!body.paperID || Number.isNaN(parseInt(body.paperID))) return NextResponse.json({ error: "invalid_paper", message: "Your paper ID is missing/invalid!" }, { status: 400 });
  if (!body.email || (body.email as string).trim().length < 1) return NextResponse.json({ error: "invalid_email", message: "Your request's email is missing/invalid!" }, { status: 400 });
  if ((body.email as string).trim().length > config.lengthLimits.emails) return NextResponse.json({ error: "email_too_large", message: `Your request's email is too long! It can be a maximum of ${config.lengthLimits.emails} characters, you are using ${(body.email as string).trim().length}.` }, { status: 422 });
  if (!body.role || !["manager", "writer", "reader"].includes((body.role as string).trim())) return NextResponse.json({ error: "invalid_role", message: "Your request's role is missing/invalid!" }, { status: 400 });
  if (!body.mode || (body.mode !== "invite" && body.mode !== "force")) return NextResponse.json({ error: "invalid_mode", message: "Your request's mode is missing/invalid!" }, { status: 400 });
  if (session.user.role !== "admin") return NextResponse.json({ error: "no_permission", message: "You don't have permission to do this." }, { status: 403 });
  const paper = await db.query.paperTable.findFirst({ where: { id: parseInt(body.paperID) }, with: { memberships: true, invites: true } });
  if (!paper) return NextResponse.json({ error: "not_found", message: "That paper ID doesn't exist." }, { status: 404 });
  if (paper.memberships.find((i) => i.email === (body.email as string).trim().toLowerCase())) return NextResponse.json({ error: "already_staff", message: "You cannot add someone who is already staff on this paper!" }, { status: 400 });
  if (body.mode === "force") {
    const user = await auth.api.listUsers({ headers: req.headers, query: { searchField: "email", searchValue: (body.email as string).trim().toLowerCase(), limit: 1 } });
    if (!user || user.users.length < 1) return NextResponse.json({ error: "not_found_user", message: "That user doesn't exist, and the mode was force. Check for this user again, or use the invite mode instead." }, { status: 404 });
    await db.insert(staffTable).values({ paperID: parseInt(body.paperID), userID: user.users[0].id, role: (body.role as string).trim() as "manager" | "writer" | "reader" });
    await db.delete(inviteTable).where(and(eq(inviteTable.paperID, parseInt(body.paperID)), eq(inviteTable.email, (body.email as string).trim().toLowerCase())));
    return NextResponse.json({ userID: user.users[0].id });
  }
  if ((paper.invites.find((e) => e.email.trim().toLowerCase() === (body.email as string).trim().toLowerCase()) || { status: "nonexistent" }).status === "pending") return NextResponse.json({ error: "already_invited", message: "This user already has a pending invite to this paper! Tell them to accept it, or use the force mode instead." }, { status: 400 });
  const invite = await db.insert(inviteTable).values({ email: (body.email as string).trim().toLowerCase(), paperID: parseInt(body.paperID), inviter: session.user.id, adminSent: true, role: (body.role as string).trim().toLowerCase() as "reader" | "writer" | "manager", status: "pending" }).returning({ inviteID: inviteTable.id });
  return NextResponse.json({ inviteID: invite[0].inviteID });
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
  if (!body.userID || (body.userID as string).trim().length < 1) return NextResponse.json({ error: "invalid_user", message: "Your user ID is missing/invalid!" }, { status: 400 });
  if (session.user.role !== "admin") return NextResponse.json({ error: "no_permission", message: "You don't have permission to do this." }, { status: 403 });
  const paper = await db.query.paperTable.findFirst({ where: { id: parseInt(body.paperID) }, with: { staff: true } });
  if (!paper) return NextResponse.json({ error: "not_found", message: "That paper ID doesn't exist." }, { status: 404 });
  if (!paper.staff.find((i) => i.userID === (body.userID as string).trim())) return NextResponse.json({ error: "not_found_user", message: "That user ID doesn't exist or isn't staff on that paper." }, { status: 404 });
  const changes = { role: (body.role as string).trim().length >= 1 ? ((body.role as string).trim() as "manager" | "writer" | "reader") : undefined };
  if (Object.keys(changes).length < 1) return NextResponse.json({ success: true, message: "No valid changes were requested.", changeFlag: true });
  if (changes.role !== undefined && (changes.role !== "manager" && changes.role !== "writer" && changes.role !== "reader")) return NextResponse.json({ error: "invalid_role", message: "The role provided isn't reader, writer, or manager." }, { status: 400 });
  await db.update(staffTable).set(changes).where(and(eq(staffTable.paperID, parseInt(body.paperID)), eq(staffTable.userID, (body.userID as string).trim())));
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
  if (!body.userID || (body.userID as string).trim().length < 1) return NextResponse.json({ error: "invalid_user", message: "Your user ID is missing/invalid!" }, { status: 400 });
  if (session.user.role !== "admin") return NextResponse.json({ error: "no_permission", message: "You don't have permission to do this." }, { status: 403 });
  const paper = await db.query.paperTable.findFirst({ where: { id: parseInt(body.paperID) }, with: { staff: true } });
  if (!paper) return NextResponse.json({ error: "not_found", message: "That paper ID doesn't exist." }, { status: 404 });
  if (!paper.staff.find((staff) => staff.userID === (body.userID as string).trim())) return NextResponse.json({ error: "not_found_user", message: "That user ID doesn't exist or isn't staff on that paper." }, { status: 404 });
  await db.delete(staffTable).where(and(eq(staffTable.paperID, paper.id), eq(staffTable.userID, (body.userID as string).trim())));
  return NextResponse.json({ success: true });
}