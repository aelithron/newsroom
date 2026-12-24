import { Metadata } from "next";
import { Suspense } from "react";
import { Loader, NoPermission, BackButton } from "../ui.module";
import { GeneralHeader } from "../framing.module";
import { auth } from "@/utils/auth";
import { headers } from "next/headers";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faGear } from "@fortawesome/free-solid-svg-icons";
import { db } from "@/utils/db";
import { SettingsForm } from "./settings.module";

export const metadata: Metadata = { title: "Settings" }
export default function Page() {
  return (
    <main>
      <Suspense fallback={<Loader>Settings</Loader>}>
        <GeneralHeader />
        <div className="flex flex-col min-h-screen p-8 md:px-20">
          <UserSettings />
        </div>
      </Suspense>
    </main>
  );
}

async function UserSettings() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) return (<NoPermission backLink="/auth" />);
  const userInfo = await db.query.user.findFirst({ where: { id: session.user.id }, with: { papers: true, staff: true } });
  if (!userInfo) return (<NoPermission backLink="/auth" />);
  return (
    <div className="flex flex-col gap-2">
      <BackButton link="/" />
      <h1 className="text-2xl font-semibold text-center md:text-start"><FontAwesomeIcon icon={faGear} /> Settings</h1>
      <SettingsForm user={userInfo} />
    </div>
  );
}