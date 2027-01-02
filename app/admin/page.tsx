import { BackButton, Loader, MenuCard, NoPermission } from "@/app/ui.module";
import { auth } from "@/utils/auth";
import { faFlag, faGear, faNewspaper, faToolbox, faUsers } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { Metadata } from "next";
import { headers } from "next/headers";
import { Suspense } from "react";

export const metadata: Metadata = { title: "Global Admin" };
export default function Page() {
  return (
    <main className="flex flex-col min-h-screen p-8 md:px-20">
      <Suspense fallback={<Loader>Global Admin</Loader>}>
        <AdminHome />
      </Suspense>
    </main>
  );
}
async function AdminHome() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session || session.user.role !== "admin") return (<NoPermission backLink="/" />);
  return (
    <div className="flex flex-col gap-2">
      <BackButton link="/" className="mb-2" />
      <h1 className="font-semibold text-2xl text-center md:text-start"><FontAwesomeIcon icon={faToolbox} /> Global Admin</h1>
      <h2 className="text-center md:text-start">Welcome, {session.user.name}!</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mt-1">
        <MenuCard icon={faUsers} title="Users" desc="Manage all users on the instance." link="/admin/users" />
        <MenuCard icon={faNewspaper} title="Papers" desc="Manage papers and their settings." link="/admin/papers" />
        <MenuCard icon={faFlag} title="Flags" desc="Act on problems with the instance." link="/admin/flags" />
        <MenuCard icon={faGear} title="Config" desc="View/modify the instance configuration." link="/admin/config" />
      </div>
    </div>
  );
}
