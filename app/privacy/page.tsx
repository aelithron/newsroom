import { Metadata } from "next";
import { Suspense } from "react";
import { ItemNotFound, Loader } from "../ui.module";
import { GeneralHeader } from "../framing.module";
import { loadConfig } from "@/utils/config";
import Markdown from "react-markdown";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faLock } from "@fortawesome/free-solid-svg-icons";

export const metadata: Metadata = { title: "Privacy Policy" }
export default function Page() {
  return (
    <main>
      <Suspense fallback={<Loader>Privacy Policy</Loader>}>
        <GeneralHeader />
        <div className="flex flex-col min-h-screen p-8 md:px-20">
          <Privacy />
        </div>
      </Suspense>
    </main>
  );
}

async function Privacy() {
  const config = await loadConfig();
  if (!config || !config.privacyPolicy) return (<ItemNotFound item="Page" backLink="/" />);
  return (
    <div className="flex flex-col gap-3 mt-4">
      <h1 className="font-semibold text-3xl text-center md:text-start"><FontAwesomeIcon icon={faLock} /> Privacy Policy</h1>
      <div className="prose dark:prose-invert flex flex-col text-center md:text-start">
        <Markdown>{config.privacyPolicy}</Markdown>
      </div>
    </div>
  );
}