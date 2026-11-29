import { BackButton, ItemNotFound, Loader, NoPermission } from "@/app/ui.module";
import { auth } from "@/utils/auth";
import { db } from "@/utils/db";
import { faUser } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { Metadata } from "next";
import { headers } from "next/headers";
import { Suspense } from "react";
import UserActions from "./user.module";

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
  const user = await db.query.user.findFirst({ where: { id: (await params).userid.trim() }, with: { papers: true, invites: true, invitedPapers: true, invitingUsers: true } });
  if (!user) return (<ItemNotFound item="User" backLink="/admin/users" />);
  return (
    <div className="flex flex-col gap-2">
      <BackButton link="/admin/users" className="mb-2" />
      <div className="flex flex-col md:flex-row gap-1 align-middle items-center">
        <h1 className="font-semibold text-2xl"><FontAwesomeIcon icon={faUser} /> {user.name}&apos;s Info</h1>
        <h2 className="text-xl px-0.5 hidden md:block">-</h2>
        <h2 className="text-xl">Global Admin</h2>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mt-1">
        <UserActions user={user} />
      </div>
    </div>
  );
}