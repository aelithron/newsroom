import { BackButton, Loader, NoPermission, PaperNotFound } from "@/app/ui.module";
import { auth } from "@/utils/auth";
import { db } from "@/utils/db";
import { faEnvelope, faUsers } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { Metadata } from "next";
import { headers } from "next/headers";
import { Suspense } from "react";
import StaffList from "./staff.module";
import Link from "next/link";
import { PaperHeader } from "@/app/framing.module";

export const metadata: Metadata = { title: "Staff | Paper Admin" };
export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  return (
    <main>
      <Suspense fallback={<Loader>Staff</Loader>}><StaffListPage params={params} /></Suspense>
    </main>
  );
}
async function StaffListPage({ params }: { params: Promise<{ id: string }> }) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) return (<PaperNotFound />);
  const paper = await db.query.paperTable.findFirst({ where: { id: parseInt((await params).id) }, with: { memberships: true, staff: true } });
  if (!paper || !paper.staff.find((a) => a.userID === session.user.id)) return (<PaperNotFound />);
  if (paper.staff.find((a) => a.userID === session.user.id)!.role !== "manager") return (<NoPermission backLink={`/paper/${(await params).id}`} />)
  return (
    <div className="flex flex-col gap-2">
      <PaperHeader paperID={paper.id} />
      <div className="flex flex-col min-h-screen p-8 md:px-20">
        <BackButton link={`/paper/${(await params).id}/admin`} className="mb-2" />
        <div className="flex flex-col md:flex-row gap-1 align-middle items-center">
          <h1 className="font-semibold text-2xl"><FontAwesomeIcon icon={faUsers} /> Staff</h1>
          <h2 className="text-xl pl-1 hidden md:block">-</h2>
          <h2 className="text-xl italic">{paper.name}</h2>
          <Link href={`/paper/${(await params).id}/admin/staff/invite`} className="hover:text-sky-500 px-2 py-1 bg-violet-300 dark:bg-violet-800 rounded-xl md:ml-2"><FontAwesomeIcon icon={faEnvelope} /> Invites</Link>
        </div>
        <StaffList paperID={paper.id} origStaff={paper.staff} memberships={paper.memberships} />
      </div>
    </div>
  )
}