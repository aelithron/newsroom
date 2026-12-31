import Image from "next/image";
import notByAI from "@/public/not-by-ai.svg";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faGithub } from "@fortawesome/free-brands-svg-icons";
import { faBriefcase, faFileContract, faFileLines, faFlag, faLock, faMicrophone, faNewspaper, faSignIn, faToolbox, faUserPlus, faUsers } from "@fortawesome/free-solid-svg-icons";
import Link from "next/link";
import { Suspense } from "react";
import { auth } from "@/utils/auth";
import { headers } from "next/headers";
import crypto from "crypto";
import { PaperDropdown, StopImpersonating, UserProfile } from "./framingclient.module";
import { db } from "@/utils/db";
import { loadConfig } from "@/utils/config";
import { paperTable } from "@/utils/schema/main";
import { eq } from "drizzle-orm";

export async function GeneralHeader() {
  return (
    <header className="flex flex-col md:flex-row justify-center md:justify-between min-w-max gap-2 p-4 md:px-8 bg-violet-200 dark:bg-violet-950 sticky top-0 z-5">
      <Link href="/" className="flex align-middle items-center gap-1 justify-center md:justify-start">
        <div className="flex gap-1 align-middle items-center hover:text-sky-500">
          <FontAwesomeIcon icon={faNewspaper} size="lg" />
          <h1 className="font-semibold text-xl">Newsroom</h1>
        </div>
        <p className="bg-amber-300 dark:bg-amber-600 p-1 rounded-lg ml-1 font-semibold">Beta</p>
      </Link>
      <Suspense fallback={<AuthButtons />}>
        <AuthedButtons loadPaperLink={true} />
      </Suspense>
    </header>
  );
}
async function AuthedButtons({ loadPaperLink }: { loadPaperLink: boolean }) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) return (<AuthButtons />);
  const gravatarURL = `https://gravatar.com/avatar/${crypto.createHash("sha256").update(session.user.email.toLowerCase().trim()).digest("hex")}?d=initials&initials=${session.user.name.split(" ").map((a) => a.substring(0, 1)).join("")}`;
  return (
    <div className="flex gap-3 items-center justify-center md:justify-start">
      {loadPaperLink && <Link href={"/paper"} className="hover:text-sky-500"><FontAwesomeIcon icon={faNewspaper} /> Papers</Link>}
      {session.user.role === "admin" && <Link href={"/admin"} className="hover:text-sky-500 bg-rose-300 dark:bg-rose-800 px-2 py-1 rounded-lg"><FontAwesomeIcon icon={faToolbox} /> Admin</Link>}
      <UserProfile imageURL={session.user.image || gravatarURL} name={session.user.name} />
    </div>
  );
}
function AuthButtons() {
  return (
    <div className="flex gap-2 items-center justify-center md:justify-start">
      <Link href={"/auth"} className="py-1 px-2 rounded-lg bg-violet-300/60 dark:bg-violet-800 hover:text-sky-500"><FontAwesomeIcon icon={faSignIn} /> Sign In</Link>
      <Link href={"/auth?hint=signup"} className="py-1 px-2 rounded-lg bg-violet-300 dark:bg-violet-600 hover:text-sky-500"><FontAwesomeIcon icon={faUserPlus} /> Sign Up</Link>
    </div>
  );
}

export function Footer() {
  return (
    <footer className="flex flex-col md:flex-row justify-center md:justify-between min-w-max gap-3 p-4 md:px-8 bg-violet-300 dark:bg-violet-950 items-center">
      <a href="https://github.com/aelithron/newsroom" target="_blank" className="flex gap-1 items-center"><FontAwesomeIcon icon={faGithub} /> Newsroom <p className="underline hover:text-sky-500">{process.env.VERSION || "Unknown Version"}</p></a>
      <Suspense>
        <LegalLinks />
      </Suspense>
      <div className="flex gap-2">
        <a href="https://notbyai.fyi" target="_blank"><Image src={notByAI} alt="Developed by a human, not AI!" /></a>
      </div>
    </footer>
  );
}

export async function LegalLinks() {
  const config = await loadConfig();
  if (!config || (!config.privacyPolicy && !config.terms)) return null;
  return (
    <div className="flex items-center gap-4">
      {config.terms && <Link href={"/terms"} className="hover:text-sky-500"><FontAwesomeIcon icon={faFileContract} /> <u>Terms</u></Link>}
      {config.privacyPolicy && <Link href={"/privacy"} className="hover:text-sky-500"><FontAwesomeIcon icon={faLock} /> <u>Privacy Policy</u></Link>}
    </div>
  );
}

export async function AdminImpersonation() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session || !session.session.impersonatedBy) return null;
  return (
    <div className="flex flex-col md:flex-row justify-center md:justify-between items-center min-w-max gap-2 px-2 py-1 md:px-8 bg-rose-300 dark:bg-rose-950 sticky top-0 z-10">
      <div className="flex flex-col md:flex-row text-center md:text-start gap-1">
        <h1>Admin - Impersonating {session.user.name}</h1>
        <p>({session.user.email})</p>
      </div>
      <StopImpersonating userID={session.user.id} />
    </div>
  );
}

export async function ReadOnlyUser() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session || !session.user.readOnly) return null;
  return (
    <div className="flex justify-center items-center text-center md:text-start min-w-max gap-2 px-2 py-1 md:px-8 bg-orange-400 dark:bg-orange-900 sticky top-0 z-9">
      <h1>A Global Admin made your account <b>read-only</b>.</h1>
    </div>
  );
}

export async function FrozenPaper({ params }: { params: Promise<{ id: string }> }) {
  const paperID = parseInt((await params).id);
  if (Number.isNaN(paperID)) return null;
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) return null;
  const papers = await db.select().from(paperTable).where(eq(paperTable.id, paperID)).limit(1);
  if (!papers || !(papers.find((paper) => paper.id === paperID) || { frozen: false }).frozen) return null;
  return (
    <div className="flex justify-center items-center text-center md:text-start min-w-max gap-2 px-2 py-1 md:px-8 bg-sky-300 dark:bg-sky-900 sticky top-0 z-9">
      <h1>A Global Admin <b>froze</b> this paper.</h1>
    </div>
  );
}

export function AdminHeader() {
  return (
    <header className="flex flex-col md:flex-row justify-center md:justify-between min-w-max gap-2 p-4 md:px-8 bg-violet-200 dark:bg-violet-950 sticky top-0 z-5">
      <div className="flex align-middle items-center gap-1 justify-center md:justify-start">
        <Link href="/" className="flex align-middle items-center gap-1 justify-center md:justify-start">
          <div className="flex gap-1 align-middle items-center hover:text-sky-500">
            <FontAwesomeIcon icon={faNewspaper} size="lg" />
            <h1 className="font-semibold text-xl">Newsroom</h1>
          </div>
          <p className="bg-amber-300 dark:bg-amber-600 p-1 rounded-lg ml-1 font-semibold">Beta</p>
        </Link>
        <Link href="/admin" className="bg-rose-300 dark:bg-rose-950 hover:text-sky-500 p-1 rounded-lg ml-2 font-semibold">Admin</Link>
      </div>
      <div className="flex items-center gap-3 mx-auto md:mx-0">
        <Link href="/admin/users" className="hover:text-sky-500"><FontAwesomeIcon icon={faUsers} /> Users</Link>
        <Link href="/admin/papers" className="hover:text-sky-500"><FontAwesomeIcon icon={faNewspaper} /> Papers</Link>
        <Link href="/admin/flags" className="hover:text-sky-500"><FontAwesomeIcon icon={faFlag} /> Flags</Link>
        <Suspense fallback={<div className="bg-slate-200 dark:bg-slate-900 rounded-lg w-10 h-10" />}>
          <AdminProfileWrapper />
        </Suspense>
      </div>
    </header>
  );
}
async function AdminProfileWrapper() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) return null;
  const gravatarURL = `https://gravatar.com/avatar/${crypto.createHash("sha256").update(session.user.email.toLowerCase().trim()).digest("hex")}?d=initials&initials=${session.user.name.split(" ").map((a) => a.substring(0, 1)).join("")}`;
  return (<UserProfile imageURL={session.user.image || gravatarURL} name={session.user.name} />);
}

export async function PaperHeader({ params }: { params: Promise<{ id: string }> }) {
  return (
    <header className="flex flex-col md:flex-row justify-center md:justify-between min-w-max gap-2 p-4 md:px-8 bg-violet-200 dark:bg-violet-950 sticky top-0 z-5">
      <div className="flex flex-col md:flex-row gap-6 justify-center md:justify-start">
        <Link href="/" className="flex align-middle items-center gap-1 justify-center md:justify-start">
          <div className="flex gap-1 align-middle items-center hover:text-sky-500">
            <FontAwesomeIcon icon={faNewspaper} size="lg" />
            <h1 className="font-semibold text-xl">Newsroom</h1>
          </div>
          <p className="bg-amber-300 dark:bg-amber-600 p-1 rounded-lg ml-1 font-semibold">Beta</p>
        </Link>
        <Suspense fallback={<PaperDropdownFallback />}>
          <PaperDropdownWrapper params={params} />
        </Suspense>
      </div>
      <div className="flex gap-3 mx-auto md:mx-0">
        <Suspense fallback={<PaperHeaderFallback />}>
          <PaperLinks params={params} />
          <AuthedButtons loadPaperLink={false} />
        </Suspense>
      </div>
    </header>
  );
}
async function PaperLinks({ params }: { params: Promise<{ id: string }> }) {
  if (Number.isNaN(parseInt((await params).id))) return null;
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) return null;
  const paper = await db.query.paperTable.findFirst({ where: { id: parseInt((await params).id) }, with: { staff: true } });
  if (!paper) return null;
  return (
    <div className="flex gap-3 items-center justify-center md:justify-start">
      <Link href={`/paper/${(await params).id}/articles`} className="hover:text-sky-500"><FontAwesomeIcon icon={faFileLines} /> Articles</Link>
      <Link href={`/paper/${(await params).id}/interviews`} className="hover:text-sky-500"><FontAwesomeIcon icon={faMicrophone} /> Interviews</Link>
      {((paper.staff.find(((s) => s.userID === session.user.id)) || { role: "" }).role === "manager") && <Link href={`/paper/${(await params).id}/management`} className="hidden lg:block hover:text-sky-500"><FontAwesomeIcon icon={faBriefcase} /> Management</Link>}
    </div>
  );
}
async function PaperDropdownWrapper({ params }: { params: Promise<{ id: string }> }) {
  if (Number.isNaN(parseInt((await params).id))) return null;
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) return null;
  const user = await db.query.user.findFirst({ where: { id: session.user.id }, with: { papers: true } });
  if (!user) return null;
  return (<PaperDropdown papers={user.papers} selectedPaper={parseInt((await params).id)} />);
}
function PaperHeaderFallback() {
  return (
    <div className="flex gap-3">
      <div className="flex gap-3 items-center justify-center md:justify-start">
        <p><FontAwesomeIcon icon={faFileLines} /> Articles</p>
        <p><FontAwesomeIcon icon={faMicrophone} /> Interviews</p>
      </div>
      <div className="bg-slate-200 dark:bg-slate-900 rounded-lg w-10 h-10" />
    </div>
  );
}
function PaperDropdownFallback() {
  return (
    <div className="flex gap-2 items-center justify-center md:justify-start">
      <FontAwesomeIcon icon={faNewspaper} />
      <select value={0} disabled={true} className="bg-violet-300 dark:bg-violet-900 py-1 px-2 rounded-lg">
        <option value={"0"}>-- Papers Home --</option>
      </select>
    </div>
  );
}