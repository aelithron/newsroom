"use client";
import { RoleParser } from "@/app/ui.module";
import { faEnvelope, faUserMinus } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { SubmitEvent, useState } from "react";

export default function InviteMgr({ paperID, inviter, origInvites, readOnly }: { paperID: number, inviter: string, origInvites: { paperID: number, id: number, email: string, role: "reader" | "writer" | "manager", status: "pending" | "declined" | "accepted", inviter: string | null }[], readOnly: boolean }) {
  const [invites, setInvites] = useState<{ paperID: number, id: number, email: string, role: "reader" | "writer" | "manager", status: "pending" | "declined" | "accepted", inviter: string | null }[]>(origInvites);
  const [email, setEmail] = useState<string>("");
  const [role, setRole] = useState<"reader" | "writer" | "manager" | "unselected">("unselected");
  async function handleSubmit(e: SubmitEvent) {
    e.preventDefault();
    if (!email || email.trim().length < 1) {
      alert("Please enter an email!");
      return;
    }
    if (!role || role === "unselected") {
      alert("Please select a role!");
      return;
    }
    let body;
    try {
      const res = await fetch("/api/paper/staff/invites", { method: "POST", body: JSON.stringify({ paperID, email: email.trim().toLowerCase(), role }) });
      body = await res.json();
    } catch (e) {
      console.error(`Error inviting user!\n${e}`);
      alert(`Error inviting user: unknown (check browser console)`);
      return;
    }
    if (body.error) {
      alert(`Error inviting user: ${body.message} (${body.error})`);
      return;
    }
    const base = [...invites];
    base.push({ id: parseInt(body.id), paperID, email: email.trim().toLowerCase(), role, status: "pending", inviter });
    setInvites(base);
    setEmail("");
    setRole("unselected");
  }
  async function cancelInvite(id: number, email: string, role: string) {
    const check = confirm(`Are you sure you want to revoke ${email}'s invite to become a ${role} on this paper?`);
    if (!check) return;
    let body;
    try {
      const res = await fetch("/api/paper/staff/invites", { method: "DELETE", body: JSON.stringify({ paperID, inviteID: id }) });
      body = await res.json();
    } catch (e) {
      console.error(`Error revoking invite!\n${e}`);
      alert(`Error revoking invite: unknown (check browser console)`);
      return;
    }
    if (body.error) {
      alert(`Error revoking invite: ${body.message} (${body.error})`);
      return;
    }
    const base = [...invites].filter((i) => i.id !== id);
    setInvites(base);
  }
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
      {!readOnly && <form onSubmit={handleSubmit} className="flex flex-col gap-2">
        <h1 className="text-xl font-semibold mb-2 text-center md:text-start">Send Invite</h1>
        <label className="font-semibold flex justify-between w-81 mx-auto md:mx-0"><p>Email</p> <p className="text-red-400">*</p></label>
        <input className="bg-slate-300 dark:bg-slate-800 w-81 p-1 rounded-lg mx-auto md:mx-0" type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
        <label className="font-semibold flex justify-between w-81 mx-auto md:mx-0"><p>Role</p> <p className="text-red-400">*</p></label>
        <select className="bg-slate-300 dark:bg-slate-800 w-81 p-1 rounded-lg mx-auto md:mx-0" value={role} onChange={(e) => setRole(e.target.value as "manager" | "reader" | "writer")}>
          <option value="unselected" disabled={true}>-- Select a Role --</option>
          <option value="reader">Reader</option>
          <option value="writer">Writer</option>
          <option value="manager">Manager</option>
        </select>
        <button type="submit" className="bg-violet-300 dark:bg-violet-800 px-2 py-1 rounded-lg hover:text-sky-500 w-fit mt-2 mx-auto md:mx-0 mb-4"><FontAwesomeIcon icon={faEnvelope} /> Send</button>
      </form>}
      <div className="lg:col-span-2">
        <h1 className="text-xl font-semibold text-center md:text-start">Pending Invites</h1>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mt-2">
          {invites.filter((i) => i.status === "pending").map((invite) => <div key={invite.id} className="p-2 rounded-lg bg-slate-300 dark:bg-slate-800 flex justify-between">
            <div className="flex flex-col gap-1">
              <h2 className="font-semibold">{invite.email}</h2>
              <RoleParser role={invite.role} />
            </div>
            {!readOnly && <button onClick={() => cancelInvite(invite.id, invite.email, invite.role)} className="bg-red-300 dark:bg-red-600 rounded-xl px-2 py-1 hover:text-sky-500"><FontAwesomeIcon icon={faUserMinus} /></button>}
          </div>)}
          {invites.filter((i) => i.status === "pending").length < 1 && <div className="flex flex-col lg:col-span-2 text-center md:text-start">
            <p>There are no pending invites on this paper!</p>
            {!readOnly && <p>Send one using the form.</p>}
          </div>}
        </div>
      </div>
    </div>
  )
}