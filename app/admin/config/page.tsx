import { BackButton, Loader, NoPermission } from "@/app/ui.module";
import { auth } from "@/utils/auth";
import { loadConfig } from "@/utils/config";
import { faGear } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { Metadata } from "next";
import { headers } from "next/headers";
import { Suspense } from "react";
import { ConfigEditor } from "./config.module";

export const metadata: Metadata = { title: "Config | Global Admin" };
export default function Page() {
  return (
    <main className="flex flex-col min-h-screen p-8 md:px-20">
      <Suspense fallback={<Loader>Instance Config</Loader>}>
        <Flags />
      </Suspense>
    </main>
  );
}
async function Flags() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session || session.user.role !== "admin") return (<NoPermission backLink="/" />);
  const config = await loadConfig();
  return (
    <div className="flex flex-col gap-2">
      <BackButton link="/admin" className="mb-2" />
      <div className="flex flex-col md:flex-row gap-1 align-middle items-center">
        <h1 className="font-semibold text-2xl"><FontAwesomeIcon icon={faGear} /> Config</h1>
        <h2 className="text-xl px-0.5 hidden md:block">-</h2>
        <h2 className="text-xl">Global Admin</h2>
      </div>
      <ConfigEditor config={config} />
    </div>
  );
}