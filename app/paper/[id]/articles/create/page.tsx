import { BackButton, Loader, NoPermission, PaperNotFound } from "@/app/ui.module";
import { auth } from "@/utils/auth";
import { db } from "@/utils/db";
import { faFileCirclePlus } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { headers } from "next/headers";
import { Suspense } from "react";
import CreateArticleForm from "./create.module";
import { Metadata } from "next";

export const metadata: Metadata = { title: "Create Article" };
export default function Page({ params }: { params: Promise<{ id: string }> }) {
  return (
    <main className="flex flex-col min-h-screen p-8 md:px-20">
      <Suspense fallback={<Loader>Article Creator</Loader>}><CreateArticlePage params={params} /></Suspense>
    </main>
  )
}
async function CreateArticlePage({ params }: { params: Promise<{ id: string }> }) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) return (<PaperNotFound />);
  const paper = await db.query.paperTable.findFirst({ where: { id: parseInt((await params).id) }, with: { staff: true, memberships: true } });
  if (!paper || !paper.staff.find((a) => a.userID === session.user.id)) return (<PaperNotFound />);
  if (!["manager", "writer"].includes(paper.staff.find((e) => e.userID === session.user.id)!.role) || session.user.readOnly) return (<NoPermission backLink={`/paper/${(await params).id}/articles`} />);
  return (
    <div className="flex flex-col gap-2">
      <BackButton link={`/paper/${(await params).id}/interviews`} />
      <div className="flex flex-col md:flex-row gap-1 align-middle items-center">
        <h1 className="font-semibold text-2xl"><FontAwesomeIcon icon={faFileCirclePlus} /> Create Article</h1>
        <h2 className="text-xl pl-1 hidden md:block">-</h2>
        <h2 className="text-xl italic">{paper.name}</h2>
      </div>
      <CreateArticleForm paperID={(await params).id} memberships={paper.memberships.filter((user) => ["manager", "writer"].includes((paper.staff.find((s) => s.userID === user.id) || { role: "reader" }).role))} />
    </div>
  );
}