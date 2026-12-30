import { auth } from "@/utils/auth";
import { db } from "@/utils/db";
import { faArrowRight, faEnvelope, faNewspaper, faPlus } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { Metadata } from "next";
import { headers } from "next/headers";
import Link from "next/link";
import { Suspense } from "react";
import { Loader, RoleParser } from "../ui.module";
import { GeneralHeader } from "../framing.module";
import { loadConfig } from "@/utils/config";

export const metadata: Metadata = { title: "Your Papers" }
export default function Page() {
  return (
    <main>
      <Suspense fallback={<Loader>Papers</Loader>}>
        <GeneralHeader />
        <div className="flex flex-col min-h-screen p-8 md:px-20">
          <div className="flex flex-col md:flex-row gap-2 align-middle mx-auto md:mx-0">
            <h1 className="text-2xl font-semibold"><FontAwesomeIcon icon={faNewspaper} /> Your Papers</h1>
            <CreatePaperButton />
          </div>
          <Papers />
        </div>
      </Suspense>
    </main>
  );
}
async function CreatePaperButton() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session || session.user.readOnly || !(await loadConfig()).features.createPapers) return null;
  return (<Link href={"/paper/create"} className="hover:text-sky-500 bg-violet-300 dark:bg-violet-800 w-fit mx-auto md:mx-0 py-1 px-2 rounded-xl"><FontAwesomeIcon icon={faPlus} /> Create</Link>);
}

async function Papers() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) return null;
  const userInfo = await db.query.user.findFirst({ where: { id: session.user.id }, with: { papers: true, staff: { columns: { role: true, paperID: true } }, invites: true } });
  if (!userInfo) return null;
  if (userInfo.papers.length < 1) {
    return (
      <div className="flex flex-col text-center md:text-start gap-1 mt-2">
        {userInfo.invites.filter((invite) => invite.status === "pending").length >= 1 && <InviteUI inviteCount={userInfo.invites.filter((invite) => invite.status === "pending").length} />}
        <p>You aren&apos;t a staff member on any papers!</p>
        <p>Please ask your manager/admin to invite <b>{session.user.email}</b> to a paper.</p>
        {!session.user.readOnly && <p>Alternatively, you can <Link href={"/paper/create"} className="underline hover:text-sky-500">create one here</Link>.</p>}
      </div>
    )
  }
  return (
    <div className="flex flex-col gap-3 mt-4">
      {userInfo.invites.filter((invite) => invite.status === "pending").length >= 1 && <InviteUI inviteCount={userInfo.invites.filter((invite) => invite.status === "pending").length} />}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
        {userInfo.papers.map((paper) => <Link key={paper.id} href={`/paper/${paper.id}`} className="flex flex-col bg-slate-200 dark:bg-slate-800 p-2 rounded-lg">
          <h1 className="hover:text-sky-500 font-semibold text-lg"><FontAwesomeIcon icon={faNewspaper} /> {paper.name}</h1>
          <RoleParser role={(userInfo.staff.find((entry) => entry.paperID === paper.id) || { role: null }).role} />
        </Link>)}
      </div>
    </div>
  );
}

function InviteUI({ inviteCount }: { inviteCount: number }) {
  return (
    <div className="flex flex-col md:flex-row items-center gap-3 p-2 rounded-lg bg-slate-300 dark:bg-slate-800 md:text-lg w-fit mx-auto md:mx-0">
      <FontAwesomeIcon icon={faEnvelope} size="lg" />
      <p>You have {inviteCount > 1 ? "pending invites" : "a pending invite"} to join {inviteCount > 1 ? "papers" : "a paper"}!</p>
      <Link href={"/paper/invite"} className="bg-violet-300 dark:bg-violet-800 py-1 px-2 rounded-lg hover:text-sky-500 mx-auto md:mx-0">Go to Invites <FontAwesomeIcon icon={faArrowRight} /></Link>
    </div>
  )
}