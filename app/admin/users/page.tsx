import { BackButton, Loader, NoPermission } from "@/app/ui.module";
import { auth } from "@/utils/auth";
import { faArrowLeft, faArrowRight, faUsers } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { Metadata } from "next";
import { headers } from "next/headers";
import Link from "next/link";
import { Suspense } from "react";
import crypto from "crypto";

export const metadata: Metadata = { title: "Users | Global Admin" };
export default function Page({ searchParams }: { searchParams: Promise<{ page?: string }> }) {
  return (
    <main className="flex flex-col min-h-screen p-8 md:px-20">
      <Suspense fallback={<Loader>User Admin</Loader>}>
        <Users searchParams={searchParams} />
      </Suspense>
    </main>
  );
}
async function Users({ searchParams }: { searchParams: Promise<{ page?: string }> }) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session || session.user.role !== "admin") return (<NoPermission backLink="/" />);
  const page = (!Number.isNaN(parseInt((await searchParams).page || "")) && parseInt((await searchParams).page!) >= 1) ? parseInt((await searchParams).page!) : 1;
  const list = await auth.api.listUsers({ headers: await headers(), query: { limit: 50, offset: ((page - 1) * 50)} });
  return (
    <div className="flex flex-col gap-2">
      <BackButton link="/admin" className="mb-2" />
      <div className="flex flex-col md:flex-row gap-1 align-middle items-center">
        <h1 className="font-semibold text-2xl"><FontAwesomeIcon icon={faUsers} /> Users</h1>
        <h2 className="text-xl px-0.5 hidden md:block">-</h2>
        <h2 className="text-xl">Global Admin</h2>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mt-1">
        {list.users.sort((a, b) => { return a.createdAt.getTime() - b.createdAt.getTime() }).map((user) => <UserCard user={user} key={user.id} />)}
      </div>
      <div className="flex gap-1 justify-center mt-1 text-lg">
        {page > 1 && <Link href={`/admin/users?page=${page - 1}`} className="hover:text-sky-500"><FontAwesomeIcon icon={faArrowLeft} /></Link>}
        <p>Page {(page)} / {Math.ceil(list.total / 50)}</p>
        {page < Math.ceil(list.total / 50) && <Link href={`/admin/users?page=${page + 1}`} className="hover:text-sky-500"><FontAwesomeIcon icon={faArrowRight} /></Link>}
      </div>
    </div>
  );
}
async function UserCard({ user }: { user: { id: string, name: string, email: string, image?: string | null } }) {
  const gravatarURL = `https://gravatar.com/avatar/${crypto.createHash("sha256").update(user.email.toLowerCase().trim()).digest("hex")}?d=initials&initials=${user.name.split(" ").map((a) => a.substring(0, 1)).join("")}`;
  return (
    <Link key={user.id} href={`/admin/users/${user.id}`} className="flex items-center gap-2 p-2 rounded-lg bg-slate-300 dark:bg-slate-800">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={user.image || gravatarURL} width={40} height={40} alt="User profile picture" className="rounded-lg" />
      <div className="flex flex-col">
        <h2 className="text-lg font-semibold hover:text-sky-500 underline -mb-0.5">{user.name}</h2>
        <p>{user.email}</p>
      </div>
    </Link>
  )
}