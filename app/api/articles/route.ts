import { auth } from "@/utils/auth";
import { loadConfig } from "@/utils/config";
import { db } from "@/utils/db";
import { articleTable } from "@/utils/schema/main";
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
  if (!body.paperID || Number.isNaN(parseInt(body.paperID))) return NextResponse.json({ error: "invalid_paper", message: "Your paper ID is missing/invalid!" }, { status: 400 });
  if (!body.title || (body.title as string).trim().length < 1) return NextResponse.json({ error: "invalid_title", message: "Your article's title is missing/invalid!" }, { status: 400 });
  if (!body.mode || !["plain", "markdown", "gdocs"].includes((body.mode as string).trim())) return NextResponse.json({ error: "invalid_mode", message: "Your article mode is missing/invalid!" }, { status: 400 });
  const config = await loadConfig();
  if ((body.title as string).trim().length > config.lengthLimits.titles) return NextResponse.json({ error: "title_too_large", message: `Your title is too long! It can be a maximum of ${config.lengthLimits.titles} characters, you are using ${(body.title as string).trim().length}.` }, { status: 422 });
  const paper = await db.query.paperTable.findFirst({ where: { id: parseInt(body.paperID) }, with: { staff: true } });
  if (!paper || !paper.staff.find((e) => e.userID === session.user.id)) return NextResponse.json({ error: "not_found", message: "Either that paper ID doesn't exist, or you don't have permission to access it." }, { status: 404 });
  if (!["manager", "writer"].includes(paper.staff.find((e) => e.userID === session.user.id)!.role)) return NextResponse.json({ error: "no_permission", message: "You don't have permission on this paper to do this." }, { status: 403 });
  if (session.user.readOnly) return NextResponse.json({ error: "read_only", message: "Your account was made read-only by a global admin, and thus cannot do this." }, { status: 403 });
  let assignee: { id: string, role: string | null, staff: { paperID: number, role: "manager" | "writer" | "reader" }[] } | undefined = undefined;
  if (body.assigned && (body.assigned as string).trim().length >= 1) {
    assignee = await db.query.user.findFirst({ where: { id: (body.assigned as string).trim() }, with: { staff: true } });
    if (!assignee || !assignee.staff.find((s) => s.paperID === parseInt(body.paperID))) return NextResponse.json({ error: "not_found_assigned", message: "The user you assigned either doesn't exist, or isn't a member of this paper." }, { status: 404 });
    if (!["manager", "writer"].includes((assignee.staff.find((s) => s.paperID === parseInt(body.paperID)) || { role: "reader" }).role)) return NextResponse.json({ error: "no_permission_assigned", message: "The user you assigned is not a manager or writer on this paper, and thus cannot be assigned to articles." }, { status: 400 });
  }
  const result = await db.insert(articleTable).values({ paperID: parseInt(body.paperID), title: (body.title as string).trim(), assigned: (assignee ? assignee.id : undefined), mode: (body.mode as string).trim() as "plain" | "gdocs" }).returning({ id: articleTable.id });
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
  if (!body.articleID || Number.isNaN(parseInt(body.articleID))) return NextResponse.json({ error: "invalid_article", message: "Your article ID is missing/invalid!" }, { status: 400 });
  if (body.title && ((body.title as string).trim().length < 1)) return NextResponse.json({ error: "invalid_title", message: "Your article title is invalid!" }, { status: 400 });
  if (body.contents && ((body.contents as string).trim().length < 1)) return NextResponse.json({ error: "invalid_contents", message: "Your article contents are invalid!" }, { status: 400 });
  if (body.mode && !["plain", "markdown", "gdocs"].includes((body.mode as string).trim())) return NextResponse.json({ error: "invalid_mode", message: "Your article mode is invalid!" }, { status: 400 });
  const config = await loadConfig();
  if (body.title && (body.title as string).trim().length > config.lengthLimits.titles) return NextResponse.json({ error: "title_too_large", message: `Your title is too long! It can be a maximum of ${config.lengthLimits.titles} characters, you are using ${(body.title as string).trim().length}.` }, { status: 422 });
  if (body.contents && (body.contents as string).trim().length > config.lengthLimits.contents) return NextResponse.json({ error: "contents_too_large", message: `Your article contents are too large! They can be a maximum of ${config.lengthLimits.contents} characters, you are using ${(body.contents as string).trim().length}.` }, { status: 422 });
  const paper = await db.query.paperTable.findFirst({ where: { id: parseInt(body.paperID) }, with: { staff: true, articles: true } });
  if (!paper || !paper.staff.find((e) => e.userID === session.user.id)) return NextResponse.json({ error: "not_found", message: "Either that paper ID doesn't exist, or you don't have permission to access it." }, { status: 404 });
  if (!paper.articles.find((e) => e.id === parseInt(body.articleID))) return NextResponse.json({ error: "not_found_article", message: "That article ID doesn't exist on that paper." }, { status: 404 });
  if (!["manager", "writer"].includes(paper.staff.find((e) => e.userID === session.user.id)!.role)) return NextResponse.json({ error: "no_permission", message: "You don't have permission on this paper to do this." }, { status: 403 });
  if (session.user.readOnly) return NextResponse.json({ error: "read_only", message: "Your account was made read-only by a global admin, and thus cannot do this." }, { status: 403 });
  let assignee: { id: string, role: string | null, staff: { paperID: number, role: "manager" | "writer" | "reader" }[] } | null | undefined = undefined;
  if (body.assigned && (body.assigned as string).trim().length >= 1) {
    assignee = await db.query.user.findFirst({ where: { id: (body.assigned as string).trim() }, with: { staff: true } });
    if (!assignee || !assignee.staff.find((s) => s.paperID === parseInt(body.paperID))) return NextResponse.json({ error: "not_found_assigned", message: "The user you assigned either doesn't exist, or isn't a member of this paper." }, { status: 404 });
    if (!["manager", "writer"].includes((assignee.staff.find((s) => s.paperID === parseInt(body.paperID)) || { role: "reader" }).role)) return NextResponse.json({ error: "no_permission_assigned", message: "The user you assigned is not a manager or writer on this paper, and thus cannot be assigned to articles." }, { status: 400 });
  }
  if (body.assigned !== undefined && (body.assigned as string).trim().length < 1) assignee = null;
  const changes = { title: ((body.title && (body.title as string).trim().length >= 1) ? (body.title as string).trim() : undefined), mode: ((body.mode && ["plain", "markdown", "gdocs"].includes((body.mode as string).trim())) ? (body.mode as string).trim() as "plain" | "markdown" | "gdocs" : undefined), assigned: (assignee ? assignee.id : assignee), body: ((body.contents && (body.contents as string).trim().length >= 1) ? (body.contents as string).trim() : undefined) };
  if (Object.keys(changes).length < 1) return NextResponse.json({ success: true, message: "No changes were requested.", changeFlag: true });
  await db.update(articleTable).set(changes).where(and(eq(articleTable.id, parseInt(body.articleID)), eq(articleTable.paperID, parseInt(body.paperID))));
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
  if (!body.articleID || Number.isNaN(parseInt(body.articleID))) return NextResponse.json({ error: "invalid_article", message: "Your article ID is missing/invalid!" }, { status: 400 });
  const paper = await db.query.paperTable.findFirst({ where: { id: parseInt(body.paperID) }, with: { staff: true, articles: { with: { gdocs: true } } } });
  if (!paper || !paper.staff.find((e) => e.userID === session.user.id)) return NextResponse.json({ error: "not_found", message: "Either that paper ID doesn't exist, or you don't have permission to access it." }, { status: 404 });
  const article = paper.articles.find((e) => e.id === parseInt(body.articleID));
  if (!article) return NextResponse.json({ error: "not_found_article", message: "That article ID doesn't exist on that paper." }, { status: 404 });
  if (!["manager", "writer"].includes(paper.staff.find((e) => e.userID === session.user.id)!.role)) return NextResponse.json({ error: "no_permission", message: "You don't have permission on this paper to do this." }, { status: 403 });
  if (session.user.readOnly) return NextResponse.json({ error: "read_only", message: "Your account was made read-only by a global admin, and thus cannot do this." }, { status: 403 });
  await db.delete(articleTable).where(and(eq(articleTable.id, article.id), eq(articleTable.paperID, paper.id)));
  return NextResponse.json({ success: true });
}