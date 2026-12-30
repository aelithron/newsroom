"use client";
import { ClientTime } from "@/app/clientui.module";
import { faClock, faMicrophone, faCaretUp, faCaretDown } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import Link from "next/link";
import { useState } from "react";

export function ViewLinkedInterviews({ interviews, questions }: { interviews: { id: number, paperID: number, createdAt: Date, name: string | null, responses: { q: number, a: string }[] }[], questions: { id: number, question: string }[] }) {
  const [open, setOpen] = useState<number | null>(null);
  function handleOpen(id: number) {
    if (open === id) {
      setOpen(null);
      return;
    }
    setOpen(id);
  }
  return (
    <div className="gap-2 flex flex-col">
      {interviews.sort((a, b) => { return a.createdAt.getTime() - b.createdAt.getTime() }).map((interview) => <div key={interview.id} className="flex flex-col gap-2">
        <div className="flex gap-1 items-center">
          <Link href={`/paper/${interview.paperID}/interviews/${interview.id}`} className="hover:text-sky-500 font-semibold"><FontAwesomeIcon icon={faMicrophone} /> <u>{interview.name || "Unknown"}</u></Link>
          <button type="button" onClick={() => handleOpen(interview.id)} className="hover:text-sky-500"><FontAwesomeIcon icon={open === interview.id ? faCaretUp : faCaretDown} /></button>
        </div>
        {open === interview.id && <div className="bg-slate-400 dark:bg-slate-900 p-2 rounded-lg mt-1">
          <p><FontAwesomeIcon icon={faClock} /> <ClientTime date={interview.createdAt} /></p>
          {interview.responses.map((res) => <div key={res.q}>
            <h2 className="font-semibold">{(questions.find((question) => question.id === res.q) || { question: "Unknown Question" }).question}</h2>
            <p>{res.a}</p>
          </div>)}
        </div>}
      </div>)}
      {interviews.length < 1 && <p className="-mt-1.5">There are no linked interviews.</p>}
    </div>
  )
}