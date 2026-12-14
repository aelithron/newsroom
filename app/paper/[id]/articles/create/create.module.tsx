"use client";
import { faGoogleDrive, faMarkdown } from "@fortawesome/free-brands-svg-icons";
import { faFileCirclePlus, faPencil } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { useRouter } from "next/navigation";
import { SubmitEvent, useState } from "react";

export default function CreateArticleForm({ paperID, memberships }: { paperID: number, memberships: { name: string, id: string }[] }) {
  const router = useRouter();
  const [title, setTitle] = useState<string>("");
  const [assigned, setAssigned] = useState<string>("");
  const [mode, setMode] = useState<"plain" | "markdown" | "gdocs">("plain");
  async function handleSubmit(e: SubmitEvent) {
    e.preventDefault();
    let body;
    if (!title || title.trim().length < 1) {
      alert("Please add a title!");
      return;
    }
    try {
      const res = await fetch("/api/articles", { method: "POST", body: JSON.stringify({ paperID, title: title.trim(), mode, assigned: (assigned.trim().length >= 1 ? assigned.trim() : undefined) }) });
      body = await res.json();
    } catch (e) {
      console.error(`Error creating article!\n${e}`);
      alert(`Error creating article: unknown (check browser console)`);
      return;
    }
    if (body.error) {
      alert(`Error creating article: ${body.message} (${body.error})`);
      return;
    }
    router.push(`/paper/${paperID}/articles/${body.id}`);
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
      <button type="submit" className="mt-4 px-2 py-1 rounded-lg bg-violet-300 dark:bg-violet-800 w-fit mx-auto md:mx-0 hover:text-sky-500"><FontAwesomeIcon icon={faFileCirclePlus} /> Create</button>
    </form>
  );
}