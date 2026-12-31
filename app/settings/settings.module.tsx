"use client";
import { authClient } from "@/utils/auth-client";
import { faLink, faSave, faUnlink } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { SubmitEvent, useState } from "react";

export function SettingsForm({ user }: { user: { name: string, email: string, emailVerified: boolean, image: string | null, readOnly: boolean | null } }) {
  const [name, setName] = useState<string>(user.name);
  const [email, setEmail] = useState<string>(user.email);
  async function handleSubmit(e: SubmitEvent) {
    e.preventDefault();
    if (name.trim().length < 1) {
      alert("Please enter your name!");
      return;
    }
    if (email.trim().length < 1) {
      alert("Please enter your email address!");
      return;
    }
    let errorState: { message?: string } | undefined;
    try {
      const res = await authClient.updateUser({ name: (name.trim() !== user.name.trim() ? name.trim() : undefined) });
      if (res.error) errorState = res.error;
    } catch (e) {
      console.error(`Error editing your account!\n${e}`);
      alert(`Error editing your account: unknown (check browser console)`);
      return;
    }
    if (errorState) {
      alert(`Error editing your account: ${errorState.message || "Unknown"}`);
      return;
    }
    if (email.trim() !== user.email.trim()) {
      try {
        const res = await authClient.changeEmail({ newEmail: email.trim() });
        if (res.error) errorState = res.error;
      } catch (e) {
        console.error(`Error editing your account!\n${e}`);
        alert(`Error editing your account: unknown (check browser console)`);
        return;
      }
      if (errorState) {
        alert(`Error editing your account: ${errorState.message || "Unknown"}`);
        return;
      }
    }
    window.location.reload();
  }
  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-3 mt-1">
      <div className="flex flex-col gap-1 mx-auto md:mx-0">
        <label className="font-semibold flex justify-between w-64 md:w-full"><p>Name</p> <p className="text-red-400">*</p></label>
        <input type="text" value={name} onChange={(e) => setName(e.target.value)} className="bg-slate-300 dark:bg-slate-800 w-64 md:w-full p-1 rounded-lg" disabled={user.readOnly !== null ? user.readOnly : false} />
      </div>
      <div className="flex flex-col gap-1 mx-auto md:mx-0">
        <label className="font-semibold flex justify-between w-64 md:w-full"><p>Email Address</p> <p className="text-red-400">*</p></label>
        <input type="text" value={email} onChange={(e) => setEmail(e.target.value)} className="bg-slate-300 dark:bg-slate-800 w-64 md:w-full p-1 rounded-lg" disabled={user.readOnly !== null ? user.readOnly : false} />
      </div>
      {!user.readOnly && <button type="submit" className="hover:text-sky-500 px-2 py-1 bg-violet-300 dark:bg-violet-900 w-fit mx-auto md:mx-0 rounded-xl"><FontAwesomeIcon icon={faSave} /> Save</button>}
    </form>
  );
}

export function NoLinkedGoogle() {
  async function linkGoogle() { await authClient.linkSocial({ provider: "google", scopes: ["https://www.googleapis.com/auth/drive.file"], additionalParams: { prompt: "select_account consent", access_type: "offline" } }); }
  return (
    <div className="flex flex-col gap-1">
      <p>You don&apos;t have a linked Google account.</p>
      <button type="button" onClick={linkGoogle} className="bg-violet-300 dark:bg-violet-800 px-2 py-1 rounded-lg hover:text-sky-500"><FontAwesomeIcon icon={faLink} /> Link Google</button>
    </div>
  );
}

export function RelinkGoogle() {
  async function linkGoogle() { await authClient.linkSocial({ provider: "google", scopes: ["https://www.googleapis.com/auth/drive.file"], additionalParams: { prompt: "select_account consent", access_type: "offline" } }); }
  return (<button type="button" onClick={linkGoogle} className="bg-violet-300 dark:bg-violet-800 px-2 py-1 rounded-lg hover:text-sky-500"><FontAwesomeIcon icon={faLink} /> Re-Link</button>);
}

export function UnlinkGoogle({ accID, allow }: { accID: string, allow: boolean }) {
  async function unlinkGoogle() {
    if (!allow) {
      alert("As your account was created with Google, it cannot be unlinked until you add a password.");
      return;
    }
    await authClient.unlinkAccount({ accountId: accID });
    window.location.reload();
  }
  return (<button type="button" onClick={unlinkGoogle} className={`bg-red-300 dark:bg-red-600 px-2 py-1 rounded-lg ${allow ? "hover:text-sky-500" : "text-slate-500"}`}><FontAwesomeIcon icon={faUnlink} /> Unlink</button>);
}