import { auth } from "@/utils/auth";
import { db } from "@/utils/db";
import { inviteTable, staffTable } from "@/utils/schema/main";
import { eq } from "drizzle-orm";
import { NextRequest, NextResponse } from "next/server";

export async function PUT(req: NextRequest) {
  const session = await auth.api.getSession({ headers: req.headers });
  if (!session) return NextResponse.json({ error: "unauthorized", message: "You aren't authenticated! Please pass your auth cookies." }, { status: 401 });
  let body;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "malformed", message: "Your request body isn't properly formatted JSON!" }, { status: 400 });
  }
  if (!body.inviteID || Number.isNaN(parseInt(body.inviteID))) return NextResponse.json({ error: "invalid_invite", message: "Your invite ID is missing/invalid!" }, { status: 400 });
  if (body.accepted === undefined || (body.accepted !== true && body.accepted !== false)) return NextResponse.json({ error: "invalid_status", message: "Your accepted parameter is missing/invalid!" }, { status: 400 });
  if (session.user.role !== "admin") return NextResponse.json({ error: "no_permission", message: "You don't have permission to do this." }, { status: 403 });
  const invite = await db.query.inviteTable.findFirst({ where: { id: parseInt(body.inviteID) }, with: { paper: true } });
  if (!invite) return NextResponse.json({ error: "not_found", message: "The invite was not found." }, { status: 404 });
  if (body.accepted) {
    const user = await auth.api.listUsers({ headers: req.headers, query: { searchField: "email", searchValue: invite.email.trim().toLowerCase(), limit: 1 } });
    if (!user || user.users.length < 1 || !user.users[0]) return NextResponse.json({ error: "not_found_user", message: "No user exists to accept this invite! Invites can only be accepted if the associated email is registered on Newsroom." }, { status: 404 });
    await db.insert(staffTable).values({ paperID: invite.paperID, userID: user.users[0].id, role: invite.role });
    await db.update(inviteTable).set({ status: "accepted" }).where(eq(inviteTable.id, parseInt(body.inviteID)));
  } else await db.update(inviteTable).set({ status: "declined" }).where(eq(inviteTable.id, parseInt(body.inviteID)));
  return NextResponse.json({ success: true });
}