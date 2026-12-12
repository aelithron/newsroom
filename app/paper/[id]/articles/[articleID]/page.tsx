import { BackButton, ItemNotFound, Loader, PaperNotFound } from "@/app/ui.module";
import { auth } from "@/utils/auth";
import { db } from "@/utils/db";
import { faFileLines } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { Metadata } from "next";
import { headers } from "next/headers";
import { Suspense } from "react";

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
  const paper = await db.query.paperTable.findFirst({ where: { id: parseInt((await params).id) }, with: { staff: true, articles: true } });
  if (!paper || !paper.staff.find((a) => a.userID === session.user.id)) return (<PaperNotFound />);
  const articleID = parseInt((await params).articleID);
  const article = paper.articles.find((a) => a.id === articleID);
  if (!article) return (<ItemNotFound item="Article" backLink={`/paper/${(await params).id}/articles`} />);
  return (
    <div className="flex flex-col gap-2">
      <BackButton link={`/paper/${(await params).id}/articles`} className="mb-2" />
      <div className="flex flex-col md:flex-row gap-1 align-middle items-center">
        <h1 className="font-semibold text-2xl"><FontAwesomeIcon icon={faFileLines} /> Article</h1>
        <h2 className="text-xl pl-1 hidden md:block">-</h2>
        <h2 className="text-xl italic">{paper.name}</h2>
      </div>
      <h1 className="text-xl font-semibold text-center md:text-start mt-1">Title: {article.title}</h1>
      <p>Assigned to: {article.assigned ? article.assigned : "No Assignee"}</p>
    </div>
  )
}