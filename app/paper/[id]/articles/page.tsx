import { PaperHeader } from "@/app/framing.module";
import { BackButton, Loader, PaperNotFound } from "@/app/ui.module";
import { auth } from "@/utils/auth";
import { db } from "@/utils/db";
import { faFileLines } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { Metadata } from "next";
import { headers } from "next/headers";
import { Suspense } from "react";

export const metadata: Metadata = { title: "Articles" };
export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  return (
    <main>
      <Suspense fallback={<Loader>Articles</Loader>}><ArticleHome params={params} /></Suspense>
    </main>
  );
}
async function ArticleHome({ params }: { params: Promise<{ id: string }> }) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) return (<PaperNotFound />);
  const paper = await db.query.paperTable.findFirst({ where: { id: parseInt((await params).id) }, with: { staff: true } });
  if (!paper || !paper.staff.find((a) => a.userID === session.user.id)) return (<PaperNotFound />);
  return (
    <div className="flex flex-col gap-2">
      <PaperHeader paperID={paper.id} />
      <div className="flex flex-col min-h-screen p-8 md:px-20">
        <BackButton link={`/paper/${(await params).id}`} className="mb-2" />
        <div className="flex flex-col md:flex-row gap-1 align-middle items-center">
          <h1 className="font-semibold text-2xl"><FontAwesomeIcon icon={faFileLines} /> Articles</h1>
          <h2 className="text-xl pl-1 hidden md:block">-</h2>
          <h2 className="text-xl italic">{paper.name}</h2>
        </div>
      </div>
    </div>
  )
}