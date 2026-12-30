import { faPlus } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import CreatePaperForm from "./create.module";
import { auth } from "@/utils/auth";
import { headers } from "next/headers";
import { Suspense } from "react";
import { GeneralHeader } from "@/app/framing.module";
import { BackButton, Loader, NoPermission } from "@/app/ui.module";
import { Metadata } from "next";
import { loadConfig } from "@/utils/config";

export const metadata: Metadata = { title: "Create Paper" };
export default function Page() {
  return (
    <main>
      <Suspense fallback={<Loader>Paper Creator</Loader>}>
        <GeneralHeader />
        <PaperCreator />
      </Suspense>
    </main>
  )
}
async function PaperCreator() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session || session.user.readOnly || !(await loadConfig()).features.createPapers) return (<NoPermission backLink="/paper" />);
  return (
    <div className="flex flex-col min-h-screen p-8 md:px-20">
      <BackButton link="/paper" />
      <h1 className="text-2xl font-semibold mt-2 text-center md:text-start"><FontAwesomeIcon icon={faPlus} /> Create a Paper</h1>
      <p className="text-center md:text-start">Note: If you are looking to join a paper, ask your manager/admin to invite you instead (with the email address <b>{session.user.email}</b>).</p>
      <CreatePaperForm />
    </div>
  );
}