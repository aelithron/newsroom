import { BackButton, Loader, PaperNotFound } from "@/app/ui.module";
import { auth } from "@/utils/auth";
import { db } from "@/utils/db";
import { faAngleRight, faMicrophone, faPlus } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { headers } from "next/headers";
import Link from "next/link";
import { Suspense } from "react";
import CreateQuestions from "./question.module";
import { Metadata } from "next";

export const metadata: Metadata = { title: "Interviews" };
export default function Page({ params }: { params: Promise<{ id: string }> }) {
  return (
    <main className="flex flex-col min-h-screen p-8 md:px-20">
      <Suspense fallback={<Loader>Interviews</Loader>}><PaperInterviews params={params} /></Suspense>
    </main>
  )
}
async function PaperInterviews({ params }: { params: Promise<{ id: string }> }) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) return (<PaperNotFound />);
  const paper = await db.query.paperTable.findFirst({ where: { id: parseInt((await params).id) }, with: { staff: true, interviews: true, questions: true } });
  if (!paper || !paper.staff.find((a) => a.userID === session.user.id)) return (<PaperNotFound />);
  return (
    <div className="flex flex-col gap-2">
      <BackButton link={`/paper/${(await params).id}`} />
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 flex flex-col gap-2">
          <div className="flex flex-col md:flex-row gap-1 align-middle items-center">
            <h1 className="font-semibold text-2xl"><FontAwesomeIcon icon={faMicrophone} /> Interviews</h1>
            <h2 className="text-xl pl-1 hidden md:block">-</h2>
            <h2 className="text-xl italic">{paper.name}</h2>
          </div>
          {(["manager", "writer"].includes(paper.staff.find((e) => e.userID === session.user.id)!.role) && !session.user.readOnly && !paper.frozen) && <Link href={`/paper/${(await params).id}/interviews/create`} className="bg-violet-300 dark:bg-violet-800 p-1 rounded-lg hover:text-sky-500 w-fit mt-1 mb-2 mx-auto md:mx-0"><FontAwesomeIcon icon={faPlus} /> Add Interview</Link>}
          {(paper.interviews.length < 1 && !paper.frozen) && <div className="flex flex-col gap-1 mt-2 text-lg lg:col-span-2">
            <p>This paper doesn&apos;t have any interviews yet!</p>
            {(!["manager", "writer"].includes(paper.staff.find((e) => e.userID === session.user.id)!.role) || session!.user.readOnly!) ? <p>Ask another team member to add one using this page.</p> : <p>Add one with the button above, or ask another team member to.</p>}
          </div>}
          {(paper.interviews.length < 1 && paper.frozen) && <p>This paper doesn&apos;t have any interviews yet!</p>}
          {paper.interviews.length >= 1 && <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {paper.interviews.sort((a, b) => b.id - a.id).map((interview) => <Link key={interview.id} href={`/paper/${paper.id}/interviews/${interview.id}`} className="flex justify-between items-center p-2 bg-slate-300 dark:bg-slate-800 rounded-lg">
              <div className="flex flex-col gap-1">
                <h2 className="font-semibold text-lg hover:text-sky-500 w-fit">{interview.name || "Unknown"}</h2>
                <p>Responses: {interview.responses.length}</p>
              </div>
              <FontAwesomeIcon icon={faAngleRight} size="2xl" className="hover:text-sky-500" />
            </Link>)}
          </div>}
        </div>
        <CreateQuestions paperID={parseInt((await params).id)} initQuestions={paper.questions.map((question) => { return { id: question.id, text: question.question, enabled: question.enabled } })} disableEdits={!["manager", "writer"].includes(paper.staff.find((e) => e.userID === session.user.id)!.role) || session!.user.readOnly! || paper.frozen} />
      </div>
    </div>
  );
}