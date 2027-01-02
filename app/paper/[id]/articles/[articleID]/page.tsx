import { BackButton, ItemNotFound, Loader, PaperNotFound } from "@/app/ui.module";
import { auth } from "@/utils/auth";
import { db } from "@/utils/db";
import { account, user } from "@/utils/schema/auth";
import { faCheck, faClock, faEye, faFileLines, faLink, faMicrophone, faNewspaper, faPencil, faQuestion, faUser } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { and, eq } from "drizzle-orm";
import { Metadata } from "next";
import { headers } from "next/headers";
import { Suspense } from "react";
import crypto from "crypto";
import Link from "next/link";
import Markdown from "react-markdown";
import { ClientTime } from "@/app/clientui.module";
import { google } from "googleapis";
import sanitize from "sanitize-html";
import juice from "juice";
import { ViewLinkedInterviews } from "./view.module";

export const metadata: Metadata = { title: "Article" };
export default async function Page({ params }: { params: Promise<{ id: string, articleID: string }> }) {
  return (
    <main className="flex flex-col min-h-screen p-8 md:px-20">
      <Suspense fallback={<Loader>Article</Loader>}><ArticleView params={params} /></Suspense>
    </main>
  );
}
async function ArticleView({ params }: { params: Promise<{ id: string, articleID: string }> }) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) return (<PaperNotFound />);
  const paper = await db.query.paperTable.findFirst({ where: { id: parseInt((await params).id) }, with: { staff: true, articles: { with: { gdocs: true, interviews: true } }, questions: true } });
  if (!paper || !paper.staff.find((a) => a.userID === session.user.id)) return (<PaperNotFound />);
  const articleID = parseInt((await params).articleID);
  const article = paper.articles.find((a) => a.id === articleID);
  if (!article) return (<ItemNotFound item="Article" backLink={`/paper/${(await params).id}/articles`} />);
  let assigned: { id: string, name: string, image: string | null, email: string } | undefined = undefined;
  let assignedGravatar: string | undefined = undefined;
  if (article.assigned) {
    const query = await db.select().from(user).where(eq(user.id, article.assigned)).limit(1);
    if (query && query.length >= 1) {
      assigned = query[0];
      assignedGravatar = `https://gravatar.com/avatar/${crypto.createHash("sha256").update(assigned.email.toLowerCase().trim()).digest("hex")}?d=initials&initials=${assigned.name.split(" ").map((a) => a.substring(0, 1)).join("")}`;
    }
  }
  return (
    <div className="flex flex-col gap-2">
      <BackButton link={`/paper/${(await params).id}/articles`} className="mb-2" />
      <div className="flex flex-col md:flex-row gap-1 align-middle items-center">
        <h1 className="font-semibold text-2xl"><FontAwesomeIcon icon={faFileLines} /> Article</h1>
        <h2 className="text-xl pl-1 hidden md:block">-</h2>
        <h2 className="text-xl italic">{paper.name}</h2>
        {(["manager", "writer"].includes((paper.staff.find((s) => s.userID === session.user.id) || { role: "reader" }).role) && !session.user.readOnly && !paper.frozen) && <Link href={`/paper/${paper.id}/articles/edit/${article.id}`} className="hover:text-sky-500 bg-violet-300 dark:bg-violet-800 px-2 py-1 rounded-lg ml-2"><FontAwesomeIcon icon={faPencil} /> Edit</Link>}
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        <div className="flex flex-col gap-3">
          <div className="flex flex-col gap-1 rounded-lg p-2 bg-slate-300 dark:bg-slate-800 h-fit">
            <h1 className="text-xl text-center md:text-start mt-1"><FontAwesomeIcon icon={faFileLines} /> <b>Title:</b> {article.title}</h1>
            <StatusDisplay status={article.status} />
            <div className="flex items-center gap-1 text-lg">
              <p><FontAwesomeIcon icon={faUser} /> Assigned to:</p>
              {assigned ? <div className="flex gap-1 items-center">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={assigned.image || assignedGravatar} alt="User profile picture" width={25} height={25} className="rounded-lg mx-0.5" />
                <p>{assigned.name}</p>
              </div> : <p>No Assignee</p>}
            </div>
            <p className="text-lg"><FontAwesomeIcon icon={faClock} /> Created: <ClientTime date={article.createdAt} /></p>
          </div>
          <div className="flex flex-col rounded-lg p-2 bg-slate-300 dark:bg-slate-800 h-fit gap-3">
            <h1 className="text-xl font-semibold -mb-2"><FontAwesomeIcon icon={faLink} /> Linked Resources</h1>
            <div className="flex flex-col gap-2">
              <h2 className="text-lg font-semibold"><FontAwesomeIcon icon={faMicrophone} /> Interviews</h2>
              <ViewLinkedInterviews interviews={article.interviews} questions={paper.questions} />
            </div>
          </div>
        </div>
        <div className="flex flex-col gap-2 lg:col-span-2">
          <h1 className="text-xl font-semibold"><FontAwesomeIcon icon={faEye} /> Preview</h1>
          <ArticlePreview article={article} />
        </div>
      </div>
    </div>
  );
}

function ArticlePreview({ article }: { article: { id: number, mode: "plain" | "markdown" | "gdocs", body: string | null, gdocs: { docID: string, account: string } | null } }) {
  switch (article.mode) {
    case "plain":
      if (!article.body || article.body.trim().length < 1) return (<p>This article doesn&apos;t have any content yet!</p>);
      return (
        <div className="wrap-break-word">
          {article.body.split("\n").map((line, i) => <p key={i}>{line}</p>)}
        </div>
      );
    case "markdown":
      if (!article.body || article.body.trim().length < 1) return (<p>This article doesn&apos;t have any content yet!</p>);
      return (
        <div className="prose dark:prose-invert *:my-1 wrap-break-word">
          <Markdown>{article.body}</Markdown>
        </div>
      );
    case "gdocs":
      if (!article.gdocs) return (<p>This article isn&apos;t linked to a Google Docs file yet.</p>);
      return (<GoogleDocsView gdocs={article.gdocs} />);
    default:
      return null;
  }
}

async function GoogleDocsView({ gdocs }: { gdocs: { docID: string, account: string } }) {
  const accList = await db.select().from(account).where(and(eq(account.id, gdocs.account), eq(account.providerId, "google"))).limit(1);
  if (!accList || accList.length < 1 || accList[0].refreshToken === null) return (<p>Couldn&apos;t find the creator&apos;s Google Docs account, please get them to re-link their Google account on the editor page.</p>);
  const googleAuth = new google.auth.OAuth2({ client_id: process.env.GOOGLE_CLIENT_ID!, client_secret: process.env.GOOGLE_CLIENT_SECRET! });
  googleAuth.setCredentials({ refresh_token: accList[0].refreshToken });
  let exported;
  try {
    exported = (await google.drive({ version: "v3", auth: googleAuth }).files.export({ fileId: gdocs.docID, mimeType: "text/html" })).data;
  } catch {
    return (<p>Failed to load the preview from Google Docs!</p>);
  }
  if (!exported) return (<p>Failed to load the preview from Google Docs!</p>);
  const content = (`${sanitize(juice(exported as string), { allowedAttributes: { ...sanitize.defaults.allowedAttributes, "*": ["style"], "img": ["src"] }, allowedTags: sanitize.defaults.allowedTags.concat(["img"]), allowedSchemesByTag: { ...sanitize.defaults.allowedSchemesByTag, "img": ["data", "https"] } })}`);
  return (<iframe srcDoc={content} sandbox="allow-popups" style={{ width: "100%", height: "800px" }} className="bg-white p-2 rounded-lg" />);
}

function StatusDisplay({ status }: { status: "draft" | "pending" | "published" }) {
  switch (status) {
    case "draft":
      return (<p className="text-lg"><FontAwesomeIcon icon={faPencil} /> Status: Draft</p>);
    case "pending":
      return (<p className="text-lg"><FontAwesomeIcon icon={faCheck} /> Status: Pending</p>);
    case "published":
      return (<p className="text-lg"><FontAwesomeIcon icon={faNewspaper} /> Status: Published</p>);
    default:
      return (<p className="text-lg"><FontAwesomeIcon icon={faQuestion} /> Status: Unknown</p>);
  }
}