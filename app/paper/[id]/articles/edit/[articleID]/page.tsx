import { BackButton, ItemNotFound, Loader, NoPermission, PaperNotFound } from "@/app/ui.module";
import { auth } from "@/utils/auth";
import { db } from "@/utils/db";
import { faPencil } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { Metadata } from "next";
import { headers } from "next/headers";
import { Suspense } from "react";
import ArticleEditor from "./editor.module";

export const metadata: Metadata = { title: "Edit Article" };
export default async function Page({ params }: { params: Promise<{ id: string, articleID: string }> }) {
  return (
    <main className="flex flex-col min-h-screen p-8 md:px-20">
      <Suspense fallback={<Loader>Article Editor</Loader>}><ArticleEdit params={params} /></Suspense>
    </main>
  );
}
async function ArticleEdit({ params }: { params: Promise<{ id: string, articleID: string }> }) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) return (<PaperNotFound />);
  const paper = await db.query.paperTable.findFirst({ where: { id: parseInt((await params).id) }, with: { staff: true, articles: { with: { gdocs: true, interviews: { columns: { id: true } } } }, memberships: true, questions: true, interviews: true } });
  if (!paper || !paper.staff.find((a) => a.userID === session.user.id)) return (<PaperNotFound />);
  if (!["manager", "writer"].includes(paper.staff.find((e) => e.userID === session.user.id)!.role) || session.user.readOnly || paper.frozen) return (<NoPermission backLink={`/paper/${(await params).id}/articles`} />);
  const articleID = parseInt((await params).articleID);
  const article = paper.articles.find((a) => a.id === articleID);
  if (!article) return (<ItemNotFound item="Article" backLink={`/paper/${(await params).id}/articles`} />);
  return (
    <div className="flex flex-col gap-2">
      <BackButton link={`/paper/${article.paperID}/articles/${article.id}`} className="mb-2" />
      <div className="flex flex-col md:flex-row gap-1 align-middle items-center">
        <h1 className="font-semibold text-2xl"><FontAwesomeIcon icon={faPencil} /> Edit Article</h1>
        <h2 className="text-xl pl-1 hidden md:block">-</h2>
        <h2 className="text-xl italic">{paper.name}</h2>
      </div>
      <ArticleEditor paperID={paper.id} article={article} memberships={paper.memberships.filter((user) => ["manager", "writer"].includes((paper.staff.find((s) => s.userID === user.id) || { role: "reader" }).role))} interviews={paper.interviews} questions={paper.questions} picker={{ appID: process.env.GOOGLE_APP_ID, clientID: process.env.GOOGLE_CLIENT_ID }} />
    </div>
  );
}