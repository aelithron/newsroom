import { BackButton, Loader, NoPermission } from "@/app/ui.module";
import { auth } from "@/utils/auth";
import { db } from "@/utils/db";
import { faFlag, faNewspaper } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { Metadata } from "next";
import { headers } from "next/headers";
import Link from "next/link";
import { Suspense } from "react";

export const metadata: Metadata = { title: "Flags | Global Admin" };
export default function Page() {
  return (
    <main className="flex flex-col min-h-screen p-8 md:px-20">
      <Suspense fallback={<Loader>Admin Flags</Loader>}>
        <Flags />
      </Suspense>
    </main>
  );
}
async function Flags() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session || session.user.role !== "admin") return (<NoPermission backLink="/" />);
  const papers = await db.query.paperTable.findMany({ with: { staff: true } });
  return (
    <div className="flex flex-col gap-2">
      <BackButton link="/admin" className="mb-2" />
      <div className="flex flex-col md:flex-row gap-1 align-middle items-center">
        <h1 className="font-semibold text-2xl"><FontAwesomeIcon icon={faFlag} /> Flags</h1>
        <h2 className="text-xl px-0.5 hidden md:block">-</h2>
        <h2 className="text-xl">Global Admin</h2>
      </div>
      <div className="flex flex-col mt-1">
        <h1 className="text-lg font-semibold text-center md:text-start"><FontAwesomeIcon icon={faNewspaper} /> Papers with No Staff</h1>
        {papers.filter((p) => p.staff.length < 1) && <div className="flex flex-col gap-1 mt-1">
          <p className="text-center md:text-start">These are inaccessible, so should be checked and potentially deleted to trim storage.</p>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {papers.filter((p) => p.staff.length < 1).sort((a, b) => { return a.id - b.id }).map((paper) => <Link href={`/admin/papers/${paper.id}`} key={paper.id} className="flex flex-col gap-1 bg-slate-300 dark:bg-slate-800 rounded-lg p-2">
              <h1 className="text-lg font-semibold hover:text-sky-500"><FontAwesomeIcon icon={faNewspaper} /> <u>{paper.name}</u></h1>
            </Link>)}
          </div>
        </div>}
        {papers.filter((p) => p.staff.length < 1).length < 1 && <p className="md:col-span-2 lg:col-span-3 text-center md:text-start">Good news! All papers have at least one staff member.</p>}
      </div>
    </div>
  );
}