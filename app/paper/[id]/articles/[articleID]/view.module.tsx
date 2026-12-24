"use client";
import { faMicrophone } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import Link from "next/link";
import { useState } from "react";

export function ViewLinkedInterviews({ interviews, questions }: { interviews: { id: number, paperID: number, createdAt: Date, name: string | null, responses: { q: number, a: string }[] }[], questions: { id: number, question: string }[] }) {
  const [open, setOpen] = useState<number | null>(null);
  return (
    <div className="gap-2 flex flex-col">
      {interviews.sort((a, b) => { return a.createdAt.getTime() - b.createdAt.getTime() }).map((interview) => <div key={interview.id} className="flex flex-col gap-2">
        <div className="flex gap-1 items-center">
          <Link href={`/paper/${interview.paperID}/interviews/${interview.id}`} className="hover:text-sky-500 font-semibold"><FontAwesomeIcon icon={faMicrophone} /> <u>{interview.name || "Unknown"}</u></Link>
        </div>
        {open === interview.id && <div>
          
        </div>}
      </div>)}
    </div>
  )
}