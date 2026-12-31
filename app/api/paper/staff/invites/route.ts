import { auth } from "@/utils/auth";
import { loadConfig } from "@/utils/config";
import { db } from "@/utils/db";
import { inviteTable } from "@/utils/schema/main";
import { and, eq } from "drizzle-orm";
import { type NextRequest, NextResponse } from "next/server";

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
  if ((body.email as string).trim().length > config.lengthLimits.emails) return NextResponse.json({ error: "email_too_large", message: `Your invited email address is too long! It can be a maximum of ${config.lengthLimits.emails} characters, you are using ${(body.email as string).trim().length}.` }, { status: 422 });
  if (!body.role || !["manager", "writer", "reader"].includes((body.role as string).trim())) return NextResponse.json({ error: "invalid_role", message: "Your request's role is missing/invalid!" }, { status: 400 });
  const paper = await db.query.paperTable.findFirst({ where: { id: parseInt(body.paperID) }, with: { staff: true, memberships: true, invites: true } });
  if (!paper || !paper.staff.find((e) => e.userID === session.user.id)) return NextResponse.json({ error: "not_found", message: "Either that paper ID doesn't exist, or you don't have permission to access it." }, { status: 404 });
  if (paper.staff.find((e) => e.userID === session.user.id)!.role !== "manager") return NextResponse.json({ error: "no_permission", message: "You don't have permission on this paper to do this." }, { status: 403 });
  if (session.user.readOnly) return NextResponse.json({ error: "read_only", message: "Your account was made read-only by a global admin, and thus cannot do this." }, { status: 403 });
  if (paper.frozen) return NextResponse.json({ error: "frozen", message: "This paper was frozen by a global admin, and thus you cannot do this." }, { status: 403 });
  if (paper.memberships.find((e) => e.email.trim().toLowerCase() === (body.email as string).trim().toLowerCase())) return NextResponse.json({ error: "already_staff", message: "You cannot invite someone who is already staff on this paper!" }, { status: 400 });
  if ((paper.invites.find((e) => e.email.trim().toLowerCase() === (body.email as string).trim().toLowerCase()) || { status: "nonexistent" }).status === "pending") return NextResponse.json({ error: "already_invited", message: "This user already has a pending invite to this paper!" }, { status: 400 });
  const result = await db.insert(inviteTable).values({ email: (body.email as string).trim().toLowerCase(), paperID: parseInt(body.paperID), inviter: session.user.id, role: (body.role as string).trim().toLowerCase() as "reader" | "writer" | "manager", status: "pending" }).returning({ id: inviteTable.id });
  return NextResponse.json({ id: result[0].id });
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
  if (!body.inviteID || Number.isNaN(parseInt(body.inviteID))) return NextResponse.json({ error: "invalid_invite", message: "Your invite ID is missing/invalid!" }, { status: 400 });
  const paper = await db.query.paperTable.findFirst({ where: { id: parseInt(body.paperID) }, with: { staff: true, invites: true } });
  if (!paper || !paper.staff.find((e) => e.userID === session.user.id)) return NextResponse.json({ error: "not_found", message: "Either that paper ID doesn't exist, or you don't have permission to access it." }, { status: 404 });
  if (paper.staff.find((e) => e.userID === session.user.id)!.role !== "manager") return NextResponse.json({ error: "no_permission", message: "You don't have permission on this paper to do this." }, { status: 403 });
  if (session.user.readOnly) return NextResponse.json({ error: "read_only", message: "Your account was made read-only by a global admin, and thus cannot do this." }, { status: 403 });
  if (paper.frozen) return NextResponse.json({ error: "frozen", message: "This paper was frozen by a global admin, and thus you cannot do this." }, { status: 403 });
  if (!paper.invites.find((i) => i.id === parseInt(body.inviteID))) return NextResponse.json({ error: "not_found_invite", message: "That invite ID doesn't exist." }, { status: 404 });
  if (paper.invites.find((i) => i.id === parseInt(body.inviteID))!.status !== "pending") return NextResponse.json({ error: "already_actioned", message: "This invite has already been either accepted or declined, and thus cannot be revoked." });
  await db.delete(inviteTable).where(and(eq(inviteTable.id, parseInt(body.inviteID)), eq(inviteTable.paperID, parseInt(body.paperID))));
  return NextResponse.json({ success: true });
}