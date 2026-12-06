import { BackButton, ItemNotFound, Loader, NoPermission } from "@/app/ui.module";
import { auth } from "@/utils/auth";
import { db } from "@/utils/db";
import { faNewspaper, faUsers } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { Metadata } from "next";
import { headers } from "next/headers";
import { Suspense } from "react";
import { EditStaffRole, PaperActions, RemoveStaff } from "./paper.module";
import crypto from "crypto";
import Link from "next/link";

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
            <p>Staff: {paper.staff.filter((s) => s.role === "manager").length} Manager(s), {paper.staff.filter((s) => s.role === "writer").length} Writer(s), {paper.staff.filter((s) => s.role === "reader").length} Reader(s) - <b>({paper.staff.length} total)</b></p>
            <PaperActions paper={paper} />
          </div>
          <div className="flex flex-col gap-2 bg-slate-300 dark:bg-slate-800 p-2 rounded-lg">
            <div className="flex gap-2 mx-auto md:mx-0">
              <h1 className="text-lg font-semibold"><FontAwesomeIcon icon={faUsers} /> Staff</h1>

            </div>
            {paper.staff.filter((s) => s.role === "manager").map((staff) => <StaffCard key={staff.userID} userID={staff.userID} role={staff.role} paper={paper} />)}
            {paper.staff.filter((s) => s.role === "writer").map((staff) => <StaffCard key={staff.userID} userID={staff.userID} role={staff.role} paper={paper} />)}
            {paper.staff.filter((s) => s.role === "reader").map((staff) => <StaffCard key={staff.userID} userID={staff.userID} role={staff.role} paper={paper} />)}
            {paper.staff.length < 1 && <div>
              <p>There are no staff on this paper! This likely means one of the following happened:</p>
              <p>- All staff deleted their Newsroom accounts</p>
              <p>- A Global Admin removed all staff from the paper</p>  
            </div>}
          </div>
        </div>
      </div>
    </div>
  );
}
async function StaffCard({ userID, role, paper }: { userID: string, role: "manager" | "writer" | "reader", paper: { name: string, id: number, memberships: { id: string, name: string, image: string | null, email: string }[]; } }) {
  const user = paper.memberships.find((user) => user.id === userID);
  if (!user) return null;
  const gravatarURL = `https://gravatar.com/avatar/${crypto.createHash("sha256").update(user.email.toLowerCase().trim()).digest("hex")}`;
  return (
    <div className="flex gap-2">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <Link href={`/admin/users/${user.id}`}><img src={user.image || gravatarURL} alt="Profile Picture" width={80} height={80} className="rounded-lg" referrerPolicy="no-referrer" /></Link>
      <div className="flex flex-col">
        <div className="flex gap-2">
          <Link href={`/admin/users/${user.id}`} className="text-lg font-semibold underline hover:text-sky-500">{user.name}</Link>
          <RemoveStaff paper={paper} user={user} role={role} />
        </div>
        <EditStaffRole paperID={paper.id} userID={user.id} curRole={role} />
      </div>
    </div>
  )
}