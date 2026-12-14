"use client";
import { faGoogleDrive, faMarkdown } from "@fortawesome/free-brands-svg-icons";
import { faPencil, faSave } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { useRouter } from "next/navigation";
import { type SubmitEvent, useState } from "react";

export default function ArticleEditor({ paperID, memberships, article }: { paperID: number, memberships: { id: string, name: string }[], article: { id: number, title: string, mode: "plain" | "markdown" | "gdocs", assigned: string | null, body: string | null, googleDocsAccount: string | null, googleDocsID: string | null, googleDocsURL: string | null } }) {
  const router = useRouter();
  const [title, setTitle] = useState<string>(article.title);
  const [assigned, setAssigned] = useState<string>(article.assigned || "");
  const [mode, setMode] = useState<"plain" | "markdown" | "gdocs">(article.mode);
  const [contents, setContents] = useState<string>(article.body || "");
  async function handleSubmit(e: SubmitEvent) {
    e.preventDefault();
    let body;
    if (!title || title.trim().length < 1) {
      alert("Please add a title!");
      return;
    }
    try {
      const res = await fetch("/api/articles", { method: "PATCH", body: JSON.stringify({ paperID, articleID: article.id, title: (title.trim() !== article.title.trim() ? title.trim() : undefined), mode: (mode !== article.mode ? mode : undefined), assigned: (assigned.trim() !== (article.assigned || "").trim() ? assigned.trim() : undefined), contents: (contents.trim() !== (article.body || "").trim() ? contents.trim() : undefined) }) });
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
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <div className="flex flex-col gap-2">
          <div className="flex flex-col gap-1">
            <label className="font-semibold justify-between flex"><p>Name</p> <p className="text-red-400">*</p></label>
            <input className="bg-slate-300 dark:bg-slate-800 p-1 rounded-lg" value={title} onChange={(e) => setTitle(e.target.value)} />
          </div>
          <div className="flex flex-col gap-1">
            <label className="font-semibold">Assigned Writer</label>
            <select className="bg-slate-300 dark:bg-slate-800 p-1 rounded-lg" value={assigned} onChange={(e) => setAssigned(e.target.value)}>
              <option value={""}>-- None --</option>
              {memberships.map((staff) => <option key={staff.id} value={staff.id}>{staff.name}</option>)}
            </select>
          </div>
          <div className="flex flex-col gap-1">
            <label className="font-semibold justify-between flex"><p>Writing Mode</p> <p className="text-red-400">*</p></label>
            <div className="grid grid-cols-2 grid-rows-2 gap-2">
              <button type="button" onClick={() => setMode("plain")} className={`hover:text-sky-500 px-2 py-1 rounded-lg ${mode === "plain" ? "bg-violet-300 dark:bg-violet-900" : "bg-violet-200 dark:bg-violet-950"}`}><FontAwesomeIcon icon={faPencil} /> Plain Text</button>
              <button type="button" onClick={() => setMode("markdown")} className={`hover:text-sky-500 px-2 py-1 rounded-lg ${mode === "markdown" ? "bg-violet-300 dark:bg-violet-900" : "bg-violet-200 dark:bg-violet-950"}`}><FontAwesomeIcon icon={faMarkdown} /> Markdown</button>
              <button type="button" onClick={() => setMode("gdocs")} className={`hover:text-sky-500 px-2 py-1 rounded-lg ${mode === "gdocs" ? "bg-violet-300 dark:bg-violet-900" : "bg-violet-200 dark:bg-violet-950"}`}><FontAwesomeIcon icon={faGoogleDrive} /> Google Docs</button>
            </div>
          </div>
          <button type="submit" className={`hidden md:block items-center mt-2 px-2 py-1 rounded-lg bg-violet-300 dark:bg-violet-800 w-fit mx-auto md:mx-0 hover:text-sky-500`}><FontAwesomeIcon icon={faSave} /> Save Edits</button>
        </div>
        {["plain", "markdown"].includes(mode) && <div className="lg:col-span-2 gap-1 flex flex-col">
          <div className="flex flex-col md:flex-row gap-1 md:justify-between">
            <label className="font-semibold">Article Content</label>
            {mode === "markdown" && <a href="https://commonmark.org/help" target="_blank" className="flex gap-1 items-center"><FontAwesomeIcon icon={faMarkdown} /> <i>Supports Markdown</i> - <p className="hover:text-sky-500 underline">Guide</p></a>}
          </div>
          <textarea rows={7} className="bg-slate-300 dark:bg-slate-800 p-1 rounded-lg mt-1" value={contents} onChange={(e) => setContents(e.target.value)} />
        </div>}
      </div>
      <button type="submit" className={`md:hidden mt-4 px-2 py-1 rounded-lg bg-violet-300 dark:bg-violet-800 w-fit mx-auto md:mx-0 hover:text-sky-500`}><FontAwesomeIcon icon={faSave} /> Save Edits</button>
    </form>
  );
}