import { auth } from "@/utils/auth";
import { db } from "@/utils/db";
import { articleGoogleDocs, articleTable } from "@/utils/schema/main";
import { and, eq } from "drizzle-orm";
import { NextRequest, NextResponse } from "next/server";
import { google } from "googleapis";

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
  if (!body.docID || (body.docID as string).trim().length < 1) return NextResponse.json({ error: "invalid_gdocs", message: "Your Google Docs ID is invalid!" }, { status: 400 });
  const paper = await db.query.paperTable.findFirst({ where: { id: parseInt(body.paperID) }, with: { staff: true, articles: { with: { gdocs: true } } } });
  if (!paper || !paper.staff.find((e) => e.userID === session.user.id)) return NextResponse.json({ error: "not_found", message: "Either that paper ID doesn't exist, or you don't have permission to access it." }, { status: 404 });
  if (!paper.articles.find((e) => e.id === parseInt(body.articleID))) return NextResponse.json({ error: "not_found_article", message: "That article ID doesn't exist on that paper." }, { status: 404 });
  if (!["manager", "writer"].includes(paper.staff.find((e) => e.userID === session.user.id)!.role)) return NextResponse.json({ error: "no_permission", message: "You don't have permission on this paper to do this." }, { status: 403 });
  if (session.user.readOnly) return NextResponse.json({ error: "read_only", message: "Your account was made read-only by a global admin, and thus cannot do this." }, { status: 403 });
  const validate = await db.select().from(articleGoogleDocs).where(eq(articleGoogleDocs.articleID, parseInt(body.articleID)));
  if (validate.length >= 1) return NextResponse.json({ error: "already_linked", message: "A Google Docs file is already linked to this article." }, { status: 400 });
  const list = await auth.api.listUserAccounts({ headers: req.headers });
  if (!list) return NextResponse.json({ error: "invalid_accounts", message: "The server couldn't find your account. Please sign out, sign back in, and try again." }, { status: 500 });
  const account = list.find((acc) => acc.providerId === "google");
  if (!account) return NextResponse.json({ error: "no_google_link", message: "You haven't linked your Google account with Newsroom yet." }, { status: 400 });
  const token = await auth.api.getAccessToken({ headers: req.headers, body: { accountId: account.id } });
  if (!token.accessToken || !token.scopes.includes("https://www.googleapis.com/auth/drive.file")) return NextResponse.json({ error: "invalid_google_link", message: "You need to re-link your Google account with Newsroom." }, { status: 400 });
  const googleAuth = new google.auth.OAuth2();
  googleAuth.setCredentials({ access_token: token.accessToken });
  let doc;
  try {
    doc = (await google.drive({ version: "v3", auth: googleAuth }).files.get({ fileId: (body.docID as string).trim(), supportsAllDrives: true, fields: "id, mimeType, capabilities(canModifyContent)" })).data;
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "docs_issue", message: "The Google Docs file was not found, or couldn't be accessed." }, { status: 400 });
  }
  if (!doc.mimeType || doc.mimeType !== "application/vnd.google-apps.document") return NextResponse.json({ error: "not_google_doc", message: "The selected file isn't a Google Docs document." }, { status: 400 });
  if (!doc.capabilities || !doc.capabilities.canModifyContent) return NextResponse.json({ error: "docs_no_edit", message: "You don't have write permission on that document! You can only link documents that you have Editor or Owner access on." }, { status: 403 });
  await db.update(articleTable).set({ mode: "gdocs" }).where(and(eq(articleTable.id, parseInt(body.articleID)), eq(articleTable.paperID, parseInt(body.paperID))));
  await db.insert(articleGoogleDocs).values({ articleID: parseInt(body.articleID), docID: doc.id!, account: account.id });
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
  if (!article.gdocs) return NextResponse.json({ error: "not_linked", message: "There isn't a Google Doc linked to that article." }, { status: 400 });
  if (!["manager", "writer"].includes(paper.staff.find((e) => e.userID === session.user.id)!.role)) return NextResponse.json({ error: "no_permission", message: "You don't have permission on this paper to do this." }, { status: 403 });
  if (session.user.readOnly) return NextResponse.json({ error: "read_only", message: "Your account was made read-only by a global admin, and thus cannot do this." }, { status: 403 });
  await db.delete(articleGoogleDocs).where(eq(articleGoogleDocs.articleID, article.id));
  return NextResponse.json({ success: true });
}