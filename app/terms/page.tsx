import { Metadata } from "next";
import { Suspense } from "react";
import { ItemNotFound, Loader } from "../ui.module";
import { GeneralHeader } from "../framing.module";
import { loadConfig } from "@/utils/config";
import Markdown from "react-markdown";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faFileContract } from "@fortawesome/free-solid-svg-icons";

export const metadata: Metadata = { title: "Privacy Policy" }
export default function Page() {
  return (
    <main>
      <Suspense fallback={<Loader>Terms and Conditions</Loader>}>
        <GeneralHeader />
        <div className="flex flex-col min-h-screen p-8 md:px-20">
          <Terms />
        </div>
      </Suspense>
    </main>
  );
}

async function Terms() {
  const config = await loadConfig();
  if (!config || !config.terms) return (<ItemNotFound item="Page" backLink="/" />);
  return (
    <div className="flex flex-col gap-1">
      <h1 className="font-semibold text-3xl text-center md:text-start mb-1"><FontAwesomeIcon icon={faFileContract} /> Terms and Conditions</h1>
      <p>By using this Newsroom instance in any way, you acknowledge and agree to the following terms and conditions.</p>
      <p>Please note that Newsroom is a free and open-source project, with the full source code available on GitHub at <a className="hover:text-sky-500 underline" href="https://github.com/aelithron/newsroom">github.com/aelithron/newsroom</a> under the MIT License.</p>
      {process.env.OVERRIDE_HOSTING_NOTICE !== "yes, i am nova and created newsroom" && <p>The following was provided by the host of this Newsroom instance. It does not necessarily represent the views of the Newsroom developer.</p>}
      <div className="prose dark:prose-invert flex flex-col text-center md:text-start mt-2">
        <Markdown>{config.terms}</Markdown>
      </div>
    </div>
  );
}