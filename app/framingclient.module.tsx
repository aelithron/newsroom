"use client";
import { authClient } from "@/utils/auth-client";
import { faGear, faNewspaper, faSignOut } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useLayoutEffect, useState } from "react";

export function UserProfile({ imageURL, name }: { imageURL: string, name: string }) {
  const [isOpen, setIsOpen] = useState<boolean>(false);
  async function signOut() {
    await authClient.signOut();
    // eslint-disable-next-line @next/next/no-location-assign-relative-destination
    window.location.href = "/";
  }
  return (
    <div className="relative">
      <button onClick={() => setIsOpen(!isOpen)}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={imageURL} alt="Profile Picture" height={40} width={40} className="rounded-lg ml-2" referrerPolicy="no-referrer" />
      </button>
      {isOpen && <div className="absolute z-15 top-20 -translate-x-40 md:translate-x-0 md:top-17 md:right-[-20] w-80 bg-violet-300 dark:bg-violet-950 p-2 rounded-lg flex justify-between gap-4 items-center">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={imageURL} alt="Profile Picture" height={60} width={60} className="rounded-lg ml-2" referrerPolicy="no-referrer" />
        <div className="flex flex-col gap-2 w-80">
          <h2>Hello, {name}!</h2>
          <Link href={"/settings"} className="py-1 px-2 rounded-lg bg-slate-300 dark:bg-slate-800 hover:text-sky-500 text-center"><FontAwesomeIcon icon={faGear} /> Settings</Link>
          <button onClick={() => signOut()} className="py-1 px-2 bg-red-300 dark:bg-red-600 rounded-lg hover:text-sky-500"><FontAwesomeIcon icon={faSignOut} /> Sign Out</button>
        </div>
      </div>}
    </div>
  )
}

export function StopImpersonating({ userID }: { userID: string }) {
  const router = useRouter();
  async function endImpersonation() {
    await authClient.admin.stopImpersonating();
    router.push(`/admin/users/${userID}`);
    window.location.reload();
  }
  return (<button onClick={endImpersonation} className="hover:text-sky-500 bg-rose-500/50 dark:bg-slate-950/50 py-1 px-2 rounded-lg text-sm"><FontAwesomeIcon icon={faSignOut} /> Stop Impersonating</button>);
}

export function PaperDropdown({ papers, selectedPaper }: { papers: { id: number, name: string }[], selectedPaper: number }) {
  const router = useRouter();
  const [selectedID, setSelectedID] = useState<string>(selectedPaper.toString());
  function handleSelect(id: string) {
    setSelectedID(id);
    if (id === "0") {
      router.push("/paper");
      return;
    }
    router.push(`/paper/${id}`);
  }
  useLayoutEffect(() => {
    return () => { setSelectedID(selectedPaper.toString()) }
  });
  return (
    <div className="flex gap-2 items-center justify-center md:justify-start">
      <FontAwesomeIcon icon={faNewspaper} />
      <select value={selectedID} onChange={(e) => handleSelect(e.target.value)} className="bg-violet-300 dark:bg-violet-900 py-1 px-2 rounded-lg">
        <option value={"0"}>-- Papers Home --</option>
        {papers.map((paper) => <div key={paper.id}>
          <option value={paper.id.toString()}>{paper.name}</option>
        </div>)}
      </select>
    </div>
  )
}