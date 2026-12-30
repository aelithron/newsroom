import { BackButton, ItemNotFound, Loader, NoPermission } from "@/app/ui.module";
import { auth } from "@/utils/auth";
import { db } from "@/utils/db";
import { faClock, faNewspaper, faSnowflake } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { Metadata } from "next";
import { headers } from "next/headers";
import { Suspense } from "react";
import { AdminStaffUI, PaperActions } from "./paper.module";
import { ClientTime } from "@/app/clientui.module";

export const metadata: Metadata = { title: "Paper | Global Admin" };
export default function Page({ params }: { params: Promise<{ paperid: string }> }) {
  return (
    <main className="flex flex-col min-h-screen p-8 md:px-20">
      <Suspense fallback={<Loader>Paper Admin</Loader>}>
        <PaperInfo params={params} />
      </Suspense>
    </main>
  );
}
async function PaperInfo({ params }: { params: Promise<{ paperid: string }> }) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session || session.user.role !== "admin") return (<NoPermission backLink="/" />);
  const paper = await db.query.paperTable.findFirst({ where: { id: parseInt((await params).paperid.trim()) }, with: { staff: true, memberships: true, invites: true } });
  if (!paper) return (<ItemNotFound item="Paper" backLink="/admin/papers" />);
  return (
    <div className="flex flex-col gap-2">
      <BackButton link="/admin/papers" className="mb-2" />
      <div className="flex flex-col md:flex-row gap-1 align-middle items-center">
        <h1 className="font-semibold text-2xl"><FontAwesomeIcon icon={faNewspaper} /> Paper Info</h1>
        <h2 className="text-xl px-0.5 hidden md:block">-</h2>
        <h2 className="text-xl">Global Admin</h2>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mt-1">
        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-1 bg-slate-300 dark:bg-slate-800 p-2 rounded-lg">
            <h1 className="text-lg font-semibold"><FontAwesomeIcon icon={faNewspaper} /> {paper.name}</h1>
            <p>Created: <FontAwesomeIcon icon={faClock} /> <ClientTime date={paper.createdAt} /></p>
            <p>Staff: {paper.staff.filter((s) => s.role === "manager").length} Manager(s), {paper.staff.filter((s) => s.role === "writer").length} Writer(s), {paper.staff.filter((s) => s.role === "reader").length} Reader(s) - <b>({paper.staff.length} total)</b></p>
            {paper.frozen && <div className="flex flex-col gap-1 mt-1">
              <h1 className="text-xl font-semibold"><FontAwesomeIcon icon={faSnowflake} className="text-sky-400" /> Frozen</h1>
              <p>This paper is marked as frozen.</p>
              <p>This means the paper and its contents cannot be changed by its staff, but it is still readable.</p>
            </div>}
            <PaperActions paper={paper} />
          </div>
          <AdminStaffUI paper={paper} adminID={session.user.id} />
        </div>
      </div>
    </div>
  );
}