import { BackButton, ItemNotFound, Loader, NoPermission } from "@/app/ui.module";
import { auth } from "@/utils/auth";
import { db } from "@/utils/db";
import { faBan, faCheck, faClock, faEnvelope, faLock, faToolbox, faUser, faX } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { Metadata } from "next";
import { headers } from "next/headers";
import { Suspense } from "react";
import crypto from "crypto";
import { UserActions, UserPapersList, UserEditor } from "./user.module";
import { ClientTime } from "@/app/clientui.module";

export const metadata: Metadata = { title: "User | Global Admin" };
export default function Page({ params }: { params: Promise<{ userid: string }> }) {
  return (
    <main className="flex flex-col min-h-screen p-8 md:px-20">
      <Suspense fallback={<Loader>User Admin</Loader>}>
        <UserInfo params={params} />
      </Suspense>
    </main>
  );
}
async function UserInfo({ params }: { params: Promise<{ userid: string }> }) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session || session.user.role !== "admin") return (<NoPermission backLink="/" />);
  const user = await db.query.user.findFirst({ where: { id: (await params).userid.trim() }, with: { papers: true, staff: true, invites: true, invitedPapers: true, invitingUsers: true } });
  if (!user) return (<ItemNotFound item="User" backLink="/admin/users" />);
  const gravatarURL = `https://gravatar.com/avatar/${crypto.createHash("sha256").update(user.email.toLowerCase().trim()).digest("hex")}?d=initials&initials=${user.name.split(" ").map((a) => a.substring(0, 1)).join("")}`;
  return (
    <div className="flex flex-col gap-2">
      <BackButton link="/admin/users" className="mb-2" />
      <div className="flex flex-col md:flex-row gap-1 align-middle items-center">
        <h1 className="font-semibold text-2xl"><FontAwesomeIcon icon={faUser} /> User&apos;s Info</h1>
        <h2 className="text-xl px-0.5 hidden md:block">-</h2>
        <h2 className="text-xl">Global Admin</h2>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mt-1">
        <div className="flex flex-col">
          <div className="flex gap-2 p-2 bg-slate-300 dark:bg-slate-800 rounded-t-lg">
            {/* eslint-disable-next-line @next/next/no-img-element*/}
            <img src={user.image || gravatarURL} alt="Profile Picture" width={100} height={100} className="rounded-lg aspect-square object-cover" />
            <div className="flex flex-col">
              <h2 className="text-xl font-semibold">{user.name}</h2>
              <p><FontAwesomeIcon icon={faEnvelope} /> {user.email} <FontAwesomeIcon icon={user.emailVerified ? faCheck : faX} className={user.emailVerified ? "text-green-500" : "text-red-500"} /></p>
              <p>Created: <FontAwesomeIcon icon={faClock} /> <ClientTime date={user.createdAt} /></p>
              <p>Role: <FontAwesomeIcon icon={user.role === "admin" ? faToolbox : faUser} /> {user.role === "admin" ? "Global Admin" : "User"}</p>
            </div>
          </div>
          {user.banned && <div className="flex flex-col gap-0.5 bg-slate-300 dark:bg-slate-800 p-2">
            <h2 className="text-xl font-semibold text-center md:text-start"><FontAwesomeIcon icon={faBan} className="text-red-500" /> Banned</h2>
            <p>This user is banned from Newsroom.</p>
            <p>Reason: {user.banReason || "Unspecified"}</p>
            <p>Expiry: {user.banExpires ? <ClientTime date={user.banExpires} options={{ dateStyle: "long" }} /> : "Never"}</p>
          </div>}
          {user.readOnly && <div className="flex flex-col gap-0.5 bg-slate-300 dark:bg-slate-800 p-2">
            <h2 className="text-xl font-semibold text-center md:text-start"><FontAwesomeIcon icon={faLock} className="text-amber-500" /> Read-Only</h2>
            <p>This user&apos;s Newsroom account is marked as read-only.</p>
            <p>This means they cannot make any changes or create anything, but can see things normally.</p>
          </div>}
          <UserActions user={user} />
          <UserEditor user={user} />
        </div>
        <UserPapersList origPapers={user.papers} origStaff={user.staff} origInvites={user.invites} invitedPapers={user.invitedPapers} invitingUsers={user.invitingUsers} />
      </div>
    </div>
  );
}