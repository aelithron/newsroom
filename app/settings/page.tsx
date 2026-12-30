import { Metadata } from "next";
import { Suspense } from "react";
import { Loader, NoPermission, BackButton } from "../ui.module";
import { GeneralHeader } from "../framing.module";
import { auth } from "@/utils/auth";
import { headers } from "next/headers";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faCheck, faEnvelope, faGear, faLink, faX } from "@fortawesome/free-solid-svg-icons";
import { db } from "@/utils/db";
import { NoLinkedGoogle, RelinkGoogle, SettingsForm, UnlinkGoogle } from "./settings.module";
import { faGoogle } from "@fortawesome/free-brands-svg-icons";
import { google } from "googleapis";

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
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
        <SettingsForm user={userInfo} />
        <div className="grid grid-cols-1 lg:grid-cols-2 lg:col-span-2 gap-3">
          <div className="flex flex-col gap-2">
            <h1 className="text-xl font-semibold"><FontAwesomeIcon icon={faLink} /> Linked Services</h1>
            <div className="bg-slate-300 dark:bg-slate-800 p-2 rounded-lg flex flex-col gap-1">
              <h2 className="text-lg font-semibold"><FontAwesomeIcon icon={faGoogle} /> Google</h2>
              <GoogleLinked />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

async function GoogleLinked() {
  const list = await auth.api.listUserAccounts({ headers: await headers() });
  const account = list.find((acc) => acc.providerId === "google");
  if (!account) return (<NoLinkedGoogle />);
  const access = await auth.api.getAccessToken({ headers: await headers(), body: { accountId: account.id } });
  if (!access) return (<NoLinkedGoogle />);
  const googleAuth = new google.auth.OAuth2();
  googleAuth.setCredentials({ access_token: access.accessToken });
  const people = google.people({ version: "v1", auth: googleAuth });
  const data = await people.people.get({ resourceName: "people/me", personFields: "names,emailAddresses,photos" });
  return (
    <div className="flex flex-col gap-2">
      <div className="flex gap-2 items-center">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={(data.data.photos!)[0].url! + "?sz=256"} alt="Google profile picture" width={84} height={84} referrerPolicy="no-referrer" className="rounded-lg" />
        <div className="flex flex-col gap-0.5">
          <p className="text-lg">{(data.data.names!)[0].displayName}</p>
          <p><FontAwesomeIcon icon={faEnvelope} /> {(data.data.emailAddresses!)[0].value}</p>
          {access.scopes.includes("https://www.googleapis.com/auth/drive.file") ? <p className="text-green-800 dark:text-green-300 text-sm"><FontAwesomeIcon icon={faCheck} /> This account will work with Newsroom!</p> : <p className="text-red-800 dark:text-red-300 text-sm"><FontAwesomeIcon icon={faX} /> This account needs to be re-linked!</p>}
        </div>
      </div>
      <div className="grid grid-rows-1 grid-cols-2 gap-2 mt-1">
        <RelinkGoogle />
        <UnlinkGoogle accID={account.id} allow={list.length < 1} />
      </div>
    </div>
  );
}