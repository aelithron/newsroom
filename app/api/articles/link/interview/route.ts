import { auth } from "@/utils/auth";
import { db } from "@/utils/db";
import { articleInterviews } from "@/utils/schema/main";
import { and, eq } from "drizzle-orm";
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
  if (!body.articleID || Number.isNaN(parseInt(body.articleID))) return NextResponse.json({ error: "invalid_article", message: "Your article ID is missing/invalid!" }, { status: 400 });
  if (!body.interviewID || Number.isNaN(parseInt(body.interviewID))) return NextResponse.json({ error: "invalid_interview", message: "Your interview ID is missing/invalid!" }, { status: 400 });
  const paper = await db.query.paperTable.findFirst({ where: { id: parseInt(body.paperID) }, with: { staff: true, articles: { with: { interviews: true } } } });
  if (!paper || !paper.staff.find((e) => e.userID === session.user.id)) return NextResponse.json({ error: "not_found", message: "Either that paper ID doesn't exist, or you don't have permission to access it." }, { status: 404 });
  const article = paper.articles.find((e) => e.id === parseInt(body.articleID));
  if (!article) return NextResponse.json({ error: "not_found_article", message: "That article ID doesn't exist on that paper." }, { status: 404 });
  if (!["manager", "writer"].includes(paper.staff.find((e) => e.userID === session.user.id)!.role)) return NextResponse.json({ error: "no_permission", message: "You don't have permission on this paper to do this." }, { status: 403 });
  if (session.user.readOnly) return NextResponse.json({ error: "read_only", message: "Your account was made read-only by a global admin, and thus cannot do this." }, { status: 403 });
  if (article.interviews.find((interview) => interview.id === parseInt(body.interviewID))) return NextResponse.json({ error: "already_linked", message: "This interview is already linked to this article." }, { status: 400 });
  await db.insert(articleInterviews).values({ articleID: article.id, interviewID: parseInt(body.interviewID) });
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
    if (!body.interviewID || Number.isNaN(parseInt(body.interviewID))) return NextResponse.json({ error: "invalid_interview", message: "Your interview ID is missing/invalid!" }, { status: 400 });
  const paper = await db.query.paperTable.findFirst({ where: { id: parseInt(body.paperID) }, with: { staff: true, articles: { with: { interviews: true } } } });
  if (!paper || !paper.staff.find((e) => e.userID === session.user.id)) return NextResponse.json({ error: "not_found", message: "Either that paper ID doesn't exist, or you don't have permission to access it." }, { status: 404 });
  const article = paper.articles.find((e) => e.id === parseInt(body.articleID));
  if (!article) return NextResponse.json({ error: "not_found_article", message: "That article ID doesn't exist on that paper." }, { status: 404 });
  if (!article.interviews.find((interview) => interview.id === parseInt(body.interviewID))) return NextResponse.json({ error: "not_linked", message: "That interview isn't linked to that article." }, { status: 400 });
  if (!["manager", "writer"].includes(paper.staff.find((e) => e.userID === session.user.id)!.role)) return NextResponse.json({ error: "no_permission", message: "You don't have permission on this paper to do this." }, { status: 403 });
  if (session.user.readOnly) return NextResponse.json({ error: "read_only", message: "Your account was made read-only by a global admin, and thus cannot do this." }, { status: 403 });
  await db.delete(articleInterviews).where(and(eq(articleInterviews.articleID, article.id), eq(articleInterviews.interviewID, parseInt(body.interviewID))));
  return NextResponse.json({ success: true });
}