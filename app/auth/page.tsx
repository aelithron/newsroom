import { Suspense } from "react";
import AuthForm from "./login.module";
import { Metadata } from "next";
import { Loader } from "../ui.module";
import { GeneralHeader } from "../framing.module";
import { loadConfig } from "@/utils/config";
import Link from "next/link";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faFileContract, faLock } from "@fortawesome/free-solid-svg-icons";

export const metadata: Metadata = { title: "Sign In / Sign Up" }
export default async function Page({ searchParams }: { searchParams: Promise<{ hint: string }> }) {
  return (
    <main>
      <Suspense fallback={<Loader />}> 
        <GeneralHeader />
        <div className="flex flex-col min-h-screen p-8 md:px-20">
          <AuthFormLoader searchParams={searchParams} />
          <LegalNotice />
        </div>
      </Suspense>
    </main>
  )
}
// i hate cache components more than words can explain
async function AuthFormLoader({ searchParams }: { searchParams: Promise<{ hint: string }> }) {
  let defaultMode: "signIn" | "signUp" = "signIn";
  const config = await loadConfig();
  if ((await searchParams).hint && (await searchParams).hint.trim().toLowerCase() === "signup" && config.features.signUps) defaultMode = "signUp";
  return <AuthForm key={defaultMode} defaultMode={defaultMode} newAllowed={config.features.signUps} googleAllowed={process.env.GOOGLE_CLIENT_ID !== undefined && process.env.GOOGLE_CLIENT_SECRET !== undefined} />
}

async function LegalNotice() {
  const config = await loadConfig();
  if (!config || (!config.terms && !config.privacyPolicy)) return null;
  return (<p className="align-middle text-center mx-auto mt-2 w-75">By logging in or signing up, you agree to the {config.terms && <Link href={"/terms"} target="_blank" className="hover:text-sky-500"><FontAwesomeIcon icon={faFileContract} /> <u>terms</u></Link>}{(config.privacyPolicy && config.terms) && " and "}{config.privacyPolicy && <Link href={"/privacy"} target="_blank" className="hover:text-sky-500"><FontAwesomeIcon icon={faLock} /> <u>privacy policy</u></Link>}.</p>)
}