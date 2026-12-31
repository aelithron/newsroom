import { BackButton, Loader, PaperNotFound } from "@/app/ui.module";
import { auth } from "@/utils/auth";
import { db } from "@/utils/db";
import { faFileCirclePlus, faFileLines, faUser } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { Metadata } from "next";
import { headers } from "next/headers";
import Link from "next/link";
import { Suspense } from "react";
import crypto from "crypto";

export const metadata: Metadata = { title: "Articles" };
export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  return (
    <main className="flex flex-col min-h-screen p-8 md:px-20">
      <Suspense fallback={<Loader>Articles</Loader>}><ArticleHome params={params} /></Suspense>
    </main>
  );
}
async function ArticleHome({ params }: { params: Promise<{ id: string }> }) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) return (<PaperNotFound />);
  const paper = await db.query.paperTable.findFirst({ where: { id: parseInt((await params).id) }, with: { staff: true, articles: true, memberships: true } });
  if (!paper || !paper.staff.find((a) => a.userID === session.user.id)) return (<PaperNotFound />);
  return (
    <div className="flex flex-col gap-2">
      <BackButton link={`/paper/${(await params).id}`} className="mb-2" />
      <div className="flex flex-col md:flex-row gap-1 align-middle items-center">
        <h1 className="font-semibold text-2xl"><FontAwesomeIcon icon={faFileLines} /> Articles</h1>
        <h2 className="text-xl pl-1 hidden md:block">-</h2>
        <h2 className="text-xl italic">{paper.name}</h2>
      </div>
      {(["manager", "writer"].includes(paper.staff.find((e) => e.userID === session.user.id)!.role) && !session!.user.readOnly && !paper.frozen) && <Link href={`/paper/${(await params).id}/articles/create`} className="bg-violet-300 dark:bg-violet-800 px-2 py-1 rounded-lg w-fit mx-auto md:mx-0 hover:text-sky-500"><FontAwesomeIcon icon={faFileCirclePlus} /> Create Article</Link>}
      {paper.articles.length >= 1 && <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mt-2">
        {paper.articles.sort((a, b) => { return b.createdAt.getTime() - a.createdAt.getTime() }).map((article) => <ArticleCard key={article.id} article={article} memberships={paper.memberships} />)}
      </div>}
      {(paper.articles.length < 1 && !paper.frozen) && <div className="text-center md:text-start text-lg">
        <p>This paper has no articles!</p>
        {(!["manager", "writer"].includes(paper.staff.find((e) => e.userID === session.user.id)!.role) || session!.user.readOnly!) ? <p>Ask another team member to create one using this page.</p> : <p>Create one with the button above, or ask another team member to.</p>}
      </div>}
      {(paper.articles.length < 1 && paper.frozen) && <p className="text-center md:text-start text-lg">This paper has no articles!</p>}
    </div>
  )
}
function ArticleCard({ article, memberships }: { article: { id: number, paperID: number, assigned: string | null, title: string }, memberships: { id: string, email: string, name: string, image: string | null }[] }) {
  let assigned: { id: string, name: string, image: string | null, email: string } | undefined = undefined;
  let assignedGravatar: string | undefined = undefined;
  if (article.assigned) {
    const query = memberships.find((user) => user.id === article.assigned);
    if (query) {
      assigned = query;
      assignedGravatar = `https://gravatar.com/avatar/${crypto.createHash("sha256").update(assigned.email.toLowerCase().trim()).digest("hex")}?d=initials&initials=${assigned.name.split(" ").map((a) => a.substring(0, 1)).join("")}`;
    }
  }
  return (
    <Link href={`/paper/${article.paperID}/articles/${article.id}`} className="flex flex-col gap-0.5 bg-slate-300 dark:bg-slate-800 p-2 rounded-lg">
      <h1 className="font-semibold text-lg hover:text-sky-500"><FontAwesomeIcon icon={faFileLines} /> <u>{article.title}</u></h1>
      <div className="flex gap-1 items-center">
        <p><FontAwesomeIcon icon={faUser} /> Assignee:</p>
        {assigned ? <div className="flex gap-1 items-center">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={assigned.image || assignedGravatar} alt="User profile picture" width={25} height={25} className="rounded-lg ml-0.5" />
          <p>{assigned.name}</p>
        </div> : <p>None</p>}
      </div>
    </Link>
  );
}