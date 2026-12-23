"use client";
import { authClient } from "@/utils/auth-client";
import { faGoogleDrive, faMarkdown } from "@fortawesome/free-brands-svg-icons";
import { faArrowUpRightFromSquare, faCaretDown, faCaretUp, faChain, faClock, faLink, faLinkSlash, faMicrophone, faPencil, faPlus, faSave, faSignOut, faTrash } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { useRouter } from "next/navigation";
import { Dispatch, SetStateAction, type SubmitEvent, useEffect, useState } from "react";
import { DrivePicker, DrivePickerDocsView } from "@googleworkspace/drive-picker-react";
import Link from "next/link";
import { ClientTime } from "@/app/clientui.module";

export default function ArticleEditor({ paperID, memberships, article, questions, interviews, picker }: { paperID: number, memberships: { id: string, name: string }[], article: { id: number, title: string, mode: "plain" | "markdown" | "gdocs", assigned: string | null, body: string | null, gdocs: { docID: string, account: string } | null, interviews: { id: number }[] }, interviews: { id: number, name: string | null, createdAt: Date, responses: { q: number, a: string }[] }[], questions: { id: number, question: string }[], picker: { clientID?: string, appID?: string } }) {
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
  async function handleUnlink() {
    const check = confirm("Are you sure you want to unlink the Google Docs file from this article?\nYou won't be able to re-link it unless you have Editor or Owner permissions on the Google Docs file.");
    if (!check) return;
    let body;
    try {
      const res = await fetch("/api/articles/link/gdoc", { method: "DELETE", body: JSON.stringify({ paperID, articleID: article.id }) });
      body = await res.json();
    } catch (e) {
      console.error(`Error un-linking Google Docs file!\n${e}`);
      alert(`Error un-linking Google Docs file: unknown (check browser console)`);
      return;
    }
    if (body.error) {
      alert(`Error un-linking Google Docs file: ${body.message} (${body.error})`);
      return;
    }
    router.push(`/paper/${paperID}/articles/${article.id}`);
  }
  async function handleDelete() {
    const check = confirm(`Are you sure you want to delete the article "${title}"?\nThis is irreversable, and will permanently delete the article.\nIf a Google Docs file is linked, it will not be automatically deleted by Newsroom.`);
    if (!check) return;
    let body;
    try {
      const res = await fetch("/api/articles", { method: "DELETE", body: JSON.stringify({ paperID, articleID: article.id }) });
      body = await res.json();
    } catch (e) {
      console.error(`Error deleting article!\n${e}`);
      alert(`Error deleting article: unknown (check browser console)`);
      return;
    }
    if (body.error) {
      alert(`Error deleting article: ${body.message} (${body.error})`);
      return;
    }
    router.push(`/paper/${paperID}/articles`);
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
          <div className="hidden md:flex gap-3 my-2">
            <button type="submit" className="px-2 py-1 rounded-lg bg-violet-300 dark:bg-violet-800 w-fit mx-auto md:mx-0 hover:text-sky-500"><FontAwesomeIcon icon={faSave} /> Save Edits</button>
            <button type="button" onClick={handleDelete} className="bg-red-300 dark:bg-red-600 px-2 py-1 rounded-lg hover:text-sky-500"><FontAwesomeIcon icon={faTrash} /> Delete Article</button>
          </div>
          <div className="flex flex-col gap-2">
            <h1 className="text-xl font-semibold"><FontAwesomeIcon icon={faLink} /> Linked Resources</h1>
            <LinkedInterviews paperID={paperID} articleID={article.id} origLinked={article.interviews.map((interview) => interview.id)} interviews={interviews} questions={questions} />
          </div>
        </div>
        {["plain", "markdown"].includes(mode) && <div className="lg:col-span-2 gap-1 flex flex-col">
          <div className="flex flex-col md:flex-row gap-1 md:justify-between">
            <label className="font-semibold">Article Content</label>
            {mode === "markdown" && <a href="https://commonmark.org/help" target="_blank" className="flex gap-1 items-center"><FontAwesomeIcon icon={faMarkdown} /> <i>Supports Markdown</i> - <p className="hover:text-sky-500 underline">Guide</p></a>}
          </div>
          <textarea rows={7} className="bg-slate-300 dark:bg-slate-800 p-1 rounded-lg mt-1" value={contents} onChange={(e) => setContents(e.target.value)} />
        </div>}
        {(mode === "gdocs" && !article.gdocs) && <PickGoogleDoc clientID={picker.clientID} appID={picker.appID} paperID={paperID} articleID={article.id} />}
        {(mode === "gdocs" && article.gdocs) && <div className="flex flex-col gap-2 lg:col-span-2">
          <div className="flex mx-auto md:mx-0 md:justify-between gap-2">
            <a href={`https://docs.google.com/document/d/${article.gdocs.docID}/edit`} target="_blank" className="hover:text-sky-500 px-2 py-1 rounded-lg bg-violet-300 dark:bg-violet-800 w-fit"><FontAwesomeIcon icon={faArrowUpRightFromSquare} /> Open in Google Docs</a>
            <button type="button" onClick={handleUnlink} className="bg-red-300 dark:bg-red-600 px-2 py-1 rounded-lg hover:text-sky-500"><FontAwesomeIcon icon={faLinkSlash} /> Unlink</button>
          </div>
          <iframe src={`https://docs.google.com/document/d/${article.gdocs.docID}/edit`} allow="fullscreen" style={{ width: "100%", height: "800px" }} className="hidden md:flex bg-white rounded-lg" />
        </div>}
      </div>
      <div className="md:hidden mt-4 flex flex-col gap-3 mx-auto">
        <button type="submit" className="px-2 py-1 rounded-lg bg-violet-300 dark:bg-violet-800 w-fit mx-auto md:mx-0 hover:text-sky-500"><FontAwesomeIcon icon={faSave} /> Save Edits</button>
        <button type="button" onClick={handleDelete} className="bg-red-300 dark:bg-red-600 px-2 py-1 rounded-lg hover:text-sky-500"><FontAwesomeIcon icon={faTrash} /> Delete Article</button>
      </div>
    </form>
  );
}

function PickGoogleDoc({ clientID, appID, paperID, articleID }: { clientID?: string, appID?: string, paperID: number, articleID: number }) {
  const router = useRouter();
  const [access, setAccess] = useState<string | null>(null);
  const [pickError, setPickError] = useState<"nolist" | "unlinked" | "notoken" | null>(null);
  const [openPicker, setOpenPicker] = useState<boolean>(false);
  useEffect(() => {
    async function getToken() {
      const list = await authClient.listAccounts();
      if (!list || !list.data) {
        setPickError("nolist");
        return;
      }
      const account = list.data.find((acc) => acc.providerId === "google");
      if (!account) {
        setPickError("unlinked");
        return;
      }
      const token = await authClient.getAccessToken({ accountId: account.id });
      if (!token || !token.data || !token.data.scopes.includes("https://www.googleapis.com/auth/drive.file")) {
        setPickError("notoken");
        return;
      }
      setAccess(token.data.accessToken);
    }
    getToken();
  }, []);
  async function handlePick(e: CustomEvent<{ docs: { id: string, url: string }[] }>) {
    e.preventDefault();
    setOpenPicker(false);
    if (!e.detail.docs || e.detail.docs.length < 1) {
      alert("You didn't select a file, please try again!");
      return;
    }
    const file = e.detail.docs[0];
    let body;
    try {
      const res = await fetch("/api/articles/link/gdoc", { method: "PATCH", body: JSON.stringify({ paperID, articleID, docID: file.id }) });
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
    router.push(`/paper/${paperID}/articles/${articleID}`);
  }
  async function signOutUser() {
    await authClient.signOut();
    router.push("/auth");
  }
  async function linkGoogle() {
    await authClient.linkSocial({ provider: "google", scopes: ["https://www.googleapis.com/auth/drive.file"], additionalParams: { prompt: "select_account consent", access_type: "offline" } });
  }
  if (!clientID || !appID) return (<p className="flex flex-col lg:col-span-2 text-center md:text-start">This Newsroom instance isn&apos;t configured for the Google Picker! Please ask a Global Admin to configure this.</p>);
  if (pickError) {
    switch (pickError) {
      case "nolist":
        return (
          <div className="flex flex-col lg:col-span-2 text-center md:text-start">
            <p>There was an error looking for your accounts! Sign out and back in, then try again.</p>
            <button type="button" onClick={signOutUser} className="bg-red-300 dark:bg-red-600 p-1 rounded-lg w-fit mx-auto md:mx-0"><FontAwesomeIcon icon={faSignOut} /> Sign Out</button>
          </div>
        );
      case "unlinked":
        return (
          <div className="flex flex-col lg:col-span-2 text-center md:text-start">
            <p>You need to link your Google account to use Google Docs.</p>
            <button type="button" onClick={linkGoogle} className="bg-violet-300 dark:bg-violet-600 p-1 rounded-lg w-fit mx-auto md:mx-0"><FontAwesomeIcon icon={faGoogleDrive} /> Link Google</button>
          </div>
        );
      case "notoken":
        return (
          <div className="flex flex-col lg:col-span-2 text-center md:text-start">
            <p>You need to re-link your Google account to use Google Docs.</p>
            <button type="button" onClick={linkGoogle} className="bg-violet-300 dark:bg-violet-600 p-1 rounded-lg w-fit mx-auto md:mx-0"><FontAwesomeIcon icon={faGoogleDrive} /> Link Google</button>
          </div>
        );
      default:
        return (<p className="flex flex-col lg:col-span-2 text-center md:text-start">An unknown error occurred!</p>);
    }
  }
  if (!access) return (<p className="flex flex-col lg:col-span-2 text-center md:text-start">Loading...</p>);
  return (
    <div className="flex flex-col">
      <button type="button" onClick={() => setOpenPicker(true)} className="bg-violet-300 dark:bg-violet-800 py-1 px-2 rounded-lg hover:text-sky-500 w-fit mx-auto md:mx-0"><FontAwesomeIcon icon={faGoogleDrive} /> Select Google Doc</button>
      {openPicker && <DrivePicker app-id={appID} client-id={clientID} oauth-token={access} title="Select an article to link into Newsroom" onPicked={handlePick}>
        <DrivePickerDocsView mime-types="application/vnd.google-apps.document" owned-by-me="true" />
        <DrivePickerDocsView mime-types="application/vnd.google-apps.document" />
      </DrivePicker>}
    </div>
  );
}

function LinkedInterviews({ paperID, articleID, origLinked, interviews, questions }: { paperID: number, articleID: number, origLinked: number[], interviews: { id: number, name: string | null, createdAt: Date, responses: { q: number, a: string }[] }[], questions: { id: number, question: string }[] }) {
  const [linked, setLinked] = useState<number[]>(origLinked);
  const [open, setOpen] = useState<number | null>(null);
  const [addDialog, setAddDialog] = useState<boolean>(false);
  const [newID, setNewID] = useState<number>(0);
  async function linkInterview() {
    if (newID === 0) {
      alert("Please select an interview to link!");
      return;
    }
    let body;
    try {
      const res = await fetch("/api/articles/link/interview", { method: "PATCH", body: JSON.stringify({ paperID, articleID, interviewID: newID }) });
      body = await res.json();
    } catch (e) {
      console.error(`Error un-linking interview!\n${e}`);
      alert(`Error un-linking interview: unknown (check browser console)`);
      return;
    }
    if (body.error) {
      alert(`Error un-linking interview: ${body.message} (${body.error})`);
      return;
    }
    const base = [...linked];
    base.push(newID);
    setLinked(base);
    setAddDialog(false);
    setNewID(0);
  }
  return (
    <div className="flex flex-col gap-2">
      <div className="items-center gap-1 flex">
        <h2 className="text-lg font-semibold"><FontAwesomeIcon icon={faMicrophone} /> Interviews</h2>
        <button type="button" onClick={() => setAddDialog(!addDialog)} className="p-1 ml-1 rounded-lg bg-violet-300 dark:bg-violet-800 hover:text-sky-500"><FontAwesomeIcon icon={faChain} /> Link</button>
      </div>
      {addDialog && <div className="flex flex-col gap-2 my-1 bg-slate-300 dark:bg-slate-800 p-2 rounded-lg">
        <h2 className="text-lg font-semibold"><FontAwesomeIcon icon={faLink} /> Link Interview</h2>
        <div className="flex flex-col gap-1">
          <label className="font-semibold justify-between flex w-81"><p>Interview</p> <p className="text-red-400">*</p></label>
          <div className="flex gap-2">
            <select className="bg-slate-400 dark:bg-slate-900 p-1 rounded-lg w-81" value={newID} onChange={(e) => setNewID(parseInt(e.target.value))}>
              <option value={0}>-- Select... --</option>
              {interviews.filter((item) => !linked.includes(item.id)).sort((a, b) => { return a.createdAt.getTime() - b.createdAt.getTime() }).map((item) => <option key={item.id} value={item.id}>{item.name || "Unknown"} - {new Intl.DateTimeFormat(undefined, { dateStyle: "short" }).format(item.createdAt)} ({item.responses.length} {item.responses.length === 1 ? "response" : "responses"})</option>)}
            </select>
            <button type="button" onClick={linkInterview} className="hover:text-sky-500 p-1 rounded-lg bg-violet-300 dark:bg-violet-800"><FontAwesomeIcon icon={faPlus} /></button>
          </div>
        </div>
      </div>}
      {linked.sort((a, b) => { return (interviews.find((item) => item.id === a) || { createdAt: new Date(0) }).createdAt.getTime() - (interviews.find((item) => item.id === b) || { createdAt: new Date(0) }).createdAt.getTime() }).map((id) => <InterviewCard key={id} paperID={paperID} articleID={articleID} interviewID={id} interviews={interviews} questions={questions} open={open === id} setOpen={setOpen} linked={linked} setLinked={setLinked} />)}
      {linked.length < 1 && <p>There are no interviews linked to this article.</p>}
    </div>
  );
}
function InterviewCard({ paperID, articleID, interviewID, interviews, questions, open, setOpen, linked, setLinked }: { paperID: number, articleID: number, interviewID: number, interviews: { id: number, name: string | null, createdAt: Date, responses: { q: number, a: string }[] }[], questions: { id: number, question: string }[], open: boolean, setOpen: Dispatch<SetStateAction<number | null>>, linked: number[], setLinked: Dispatch<SetStateAction<number[]>> }) {
  const interview = interviews.find((interview) => interview.id === interviewID);
  if (!interview) return null;
  function handleOpen() {
    if (open) {
      setOpen(null);
      return;
    }
    setOpen(interviewID);
  }
  async function unlinkInterview() {
    const check = confirm(`Are you sure you want to un-link the interview with ${(interview || { name: null }).name || "Unknown"} from this article?`);
    if (!check) return;
    let body;
    try {
      const res = await fetch("/api/articles/link/interview", { method: "DELETE", body: JSON.stringify({ paperID, articleID, interviewID }) });
      body = await res.json();
    } catch (e) {
      console.error(`Error un-linking interview!\n${e}`);
      alert(`Error un-linking interview: unknown (check browser console)`);
      return;
    }
    if (body.error) {
      alert(`Error un-linking interview: ${body.message} (${body.error})`);
      return;
    }
    const base = [...linked].filter((link) => link !== interviewID);
    setLinked(base);
  }
  return (
    <div className="flex flex-col gap-0.5 bg-slate-300 dark:bg-slate-800 p-2 rounded-lg">
      <div className="flex gap-1 items-center justify-between">
        <div className="flex gap-1">
          <Link href={`/paper/${paperID}/interviews/${interview.id}`} target="_blank" className="font-semibold hover:text-sky-500"><FontAwesomeIcon icon={faMicrophone} /> <u>{interview.name || "Unknown"}</u></Link>
          <p>({interview.responses.length} {interview.responses.length === 1 ? "response" : "responses"})</p>
          <button type="button" className="hover:text-sky-500" onClick={handleOpen}><FontAwesomeIcon icon={open ? faCaretUp : faCaretDown} /></button>
        </div>
        <button type="button" onClick={unlinkInterview} className="hover:text-sky-500 p-1 rounded-lg bg-red-300 dark:bg-red-600"><FontAwesomeIcon icon={faLinkSlash} /></button>
      </div>
      <p><FontAwesomeIcon icon={faClock} /> <ClientTime date={interview.createdAt} /></p>
      {open && <div className="bg-slate-400 dark:bg-slate-900 p-2 rounded-lg mt-1">
        {interview.responses.map((res) => <div key={res.q}>
          <h2 className="font-semibold">{(questions.find((question) => question.id === res.q) || { question: "Unknown Question" }).question}</h2>
          <p>{res.a}</p>
        </div>)}
        {interview.responses.length < 1 && <p>This interview has no responses.</p>}
      </div>}
    </div>
  );
}