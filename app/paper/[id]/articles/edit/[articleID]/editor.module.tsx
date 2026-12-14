"use client";
import { faGoogleDrive, faMarkdown } from "@fortawesome/free-brands-svg-icons";
import { faPencil, faSave } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { useRouter } from "next/navigation";
import { type SubmitEvent, useState } from "react";

export default function ArticleEditor({ paperID, memberships, article }: { paperID: number, memberships: { id: string, name: string }[], article: { id: number, title: string, mode: "plain" | "markdown" | "gdocs", assigned: string | null } }) {
  const router = useRouter();
  const [title, setTitle] = useState<string>(article.title);
  const [assigned, setAssigned] = useState<string>(article.assigned || "");
  const [mode, setMode] = useState<"plain" | "markdown" | "gdocs">(article.mode);
  async function handleSubmit(e: SubmitEvent) {
    e.preventDefault();
    let body;
    if (!title || title.trim().length < 1) {
      alert("Please add a title!");
      return;
    }
    try {
      const res = await fetch("/api/articles", { method: "PATCH", body: JSON.stringify({ paperID, articleID: article.id, title: (title.trim() !== article.title.trim() ? title.trim() : undefined), mode: (mode !== article.mode ? mode : undefined), assigned: (assigned.trim() !== (article.assigned || "").trim() ? assigned.trim() : undefined) }) });
      body = await res.json();
    } catch (e) {
      console.error(`Error editing article!\n${e}`);
      alert(`Error editing article: unknown (check browser console)`);
      return;
    }
    if (body.error) {
      alert(`Error editing article: ${body.message} (${body.error})`);
      return;
    }
    router.push(`/paper/${paperID}/articles/${article.id}`);
  }
  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-2 mt-2">
      <div className="flex flex-col gap-1 mx-auto md:mx-0">
        <label className="font-semibold justify-between flex w-81"><p>Name</p> <p className="text-red-400">*</p></label>
        <input className="bg-slate-300 dark:bg-slate-800 w-81 p-1 rounded-lg" value={title} onChange={(e) => setTitle(e.target.value)} />
      </div>
      <div className="flex flex-col gap-1 mx-auto md:mx-0">
        <label className="font-semibold w-81">Assigned Writer</label>
        <select className="bg-slate-300 dark:bg-slate-800 w-81 p-1 rounded-lg" value={assigned} onChange={(e) => setAssigned(e.target.value)}>
          <option value={""}>-- None --</option>
          {memberships.map((staff) => <option key={staff.id} value={staff.id}>{staff.name}</option>)}
        </select>
      </div>
      <div className="flex flex-col gap-1 mx-auto md:mx-0">
        <label className="font-semibold justify-between flex w-81"><p>Writing Mode</p> <p className="text-red-400">*</p></label>
        <div className="grid grid-cols-2 grid-rows-2 w-81 gap-2">
          <button type="button" onClick={() => setMode("plain")} className={`hover:text-sky-500 px-2 py-1 rounded-lg ${mode === "plain" ? "bg-violet-300 dark:bg-violet-900" : "bg-violet-200 dark:bg-violet-950"}`}><FontAwesomeIcon icon={faPencil} /> Plain Text</button>
          <button type="button" onClick={() => setMode("markdown")} className={`hover:text-sky-500 px-2 py-1 rounded-lg ${mode === "markdown" ? "bg-violet-300 dark:bg-violet-900" : "bg-violet-200 dark:bg-violet-950"}`}><FontAwesomeIcon icon={faMarkdown} /> Markdown</button>
          <button type="button" onClick={() => setMode("gdocs")} className={`hover:text-sky-500 px-2 py-1 rounded-lg ${mode === "gdocs" ? "bg-violet-300 dark:bg-violet-900" : "bg-violet-200 dark:bg-violet-950"}`}><FontAwesomeIcon icon={faGoogleDrive} /> Google Docs</button>
        </div>
      </div>
      <button type="submit" className="mt-4 px-2 py-1 rounded-lg bg-violet-300 dark:bg-violet-800 w-fit mx-auto md:mx-0 hover:text-sky-500"><FontAwesomeIcon icon={faSave} /> Save Edits</button>
    </form>
  );
}