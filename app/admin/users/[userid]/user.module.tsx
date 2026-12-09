"use client";
import { RoleParser } from "@/app/ui.module";
import { authClient } from "@/utils/auth-client";
import { faCheck, faClock, faEnvelope, faHammer, faMagnifyingGlass, faNewspaper, faPencil, faSave, faToolbox, faUser, faX } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { SubmitEvent, useState } from "react";

type UserInfo = { id: string, name: string, email: string, emailVerified: boolean, readOnly: boolean | null, image: string | null, role: string | null, banned: boolean | null, banReason: string | null, banExpires: Date | null }
export function UserActions({ user }: { user: UserInfo }) {
  const router = useRouter();
  const [dialog, setDialog] = useState<"ban" | null>(null);
  async function startImpersonating() {
    if (user.role === "admin") {
      alert("You can't impersonate an admin!");
      return;
    }
    if (user.banned) {
      alert("You can't impersonate a banned user!");
      return;
    }
    await authClient.admin.impersonateUser({ userId: user.id });
    router.push("/");
    window.location.reload();
  }
  async function handleBanButton() {
    if (!user.banned) {
      if (dialog === "ban") {
        setDialog(null);
        return;
      }
      setDialog("ban");
      return;
    }
    const check = confirm(`Are you sure you want to unban ${user.name} (${user.email})?\n\nThey were banned for "${user.banReason || "Unspecified"}".\n${user.banExpires ? `This ban will expire ${new Date(user.banExpires).toLocaleString(undefined, { year: "2-digit", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit" })}` : "This is a permanent ban (won't expire automatically)."}`);
    if (!check) return;
    await authClient.admin.unbanUser({ userId: user.id });
    window.location.reload();
  }
  return (
    <div className="flex flex-col gap-2">
      <div className="flex gap-2 justify-center p-2 bg-slate-300 dark:bg-slate-800 rounded-b-lg">
        <button onClick={() => handleBanButton()} className="py-1 px-2 col-span-3 rounded-lg bg-red-300 dark:bg-red-600 hover:text-sky-500"><FontAwesomeIcon icon={faHammer} /> {user.banned ? "Unban" : "Ban"}</button>
        <button onClick={() => startImpersonating()} className="p-1 px-2 col-span-5 rounded-lg bg-amber-300 dark:bg-amber-600 hover:text-sky-500"><FontAwesomeIcon icon={faMagnifyingGlass} /> Impersonate</button>
      </div>
      {dialog === "ban" && <BanDialog user={user} />}
    </div>
  );
}
function BanDialog({ user }: { user: UserInfo }) {
  const [reason, setReason] = useState<string>("");
  const [permanent, setPermanent] = useState<boolean>(true);
  const startingDate = new Date();
  startingDate.setDate(startingDate.getDate() + 7);
  const [expiresAt, setExpiresAt] = useState<string>(new Date(startingDate.getTime() - (startingDate.getTimezoneOffset() * 60000)).toISOString().slice(0, 16));
  async function issueBan(e: SubmitEvent) {
    e.preventDefault();
    await authClient.admin.banUser({ userId: user.id, banReason: (reason.trim().length > 1 ? reason.trim() : undefined), banExpiresIn: (!permanent ? ((new Date(expiresAt).getTime() - new Date().getTime()) / 1000) : undefined) });
    window.location.reload();
  }
  return (
    <form onSubmit={issueBan} className="flex flex-col gap-2 p-2 bg-slate-300 dark:bg-slate-800 rounded-lg">
      <h1 className="text-lg font-semibold text-center">Ban User</h1>
      <div className="flex flex-col gap-1 mx-auto">
        <label className="font-semibold flex justify-between w-75"><p>Duration</p> <p className="text-red-400">*</p></label>
        <div className="flex gap-2 items-center">
          <label>Permanent?</label>
          <input type="checkbox" checked={permanent} onChange={(e) => setPermanent(e.target.checked)} />
        </div>
        {!permanent && <div className="flex gap-2 items-center">
          <label>Expiry:</label>
          <input type="datetime-local" className="bg-slate-400 dark:bg-slate-900 w-60 p-1 rounded-lg" value={expiresAt} onChange={(e) => setExpiresAt(e.target.value)} min={new Date(new Date().getTime() - (new Date().getTimezoneOffset() * 60000)).toISOString().slice(0, 16)} />
        </div>}
      </div>
      <div className="flex flex-col gap-1 mx-auto">
        <label className="font-semibold flex justify-between w-75">Reason</label>
        <textarea rows={6} className="bg-slate-400 dark:bg-slate-900 w-75 p-1 rounded-lg" value={reason} onChange={(e) => setReason(e.target.value)} />
      </div>
      <button type="submit" className="px-2 py-1 mt-2 rounded-lg bg-red-300 dark:bg-red-700 w-fit mx-auto hover:text-sky-500"><FontAwesomeIcon icon={faHammer} /> Issue Ban</button>
    </form>
  );
}

export function UserEditor({ user }: { user: UserInfo }) {
  const [name, setName] = useState<string>(user.name);
  const [email, setEmail] = useState<string>(user.email);
  const [emailVerified, setEmailVerified] = useState<boolean>(user.emailVerified);
  const [role, setRole] = useState<string>(user.role !== null ? user.role : "user");
  const [readOnly, setReadOnly] = useState<boolean>(user.readOnly !== null ? user.readOnly : false);
  async function handleSubmit(e: SubmitEvent) {
    e.preventDefault();
    if (!name || name.trim().length < 1) {
      alert("Please enter the user's name!");
      return;
    }
    if (!email || email.trim().length < 1) {
      alert("Please enter the user's email!");
      return;
    }
    if (readOnly && role === "admin") {
      alert("Global Admins cannot be made read-only!");
      return;
    }
    if (user.role !== "admin" && role === "admin") {
      const check = confirm(`You are about to promote ${user.name} from User to Global Admin. *THIS IS A MAJOR DECISION!*\n\nThis user will be able to manage this Newsroom instance in its entirety (including ALL users and papers), with all of the powers you have.\nMake sure you trust them 100% before doing this.`);
      if (!check) return;
    }
    if (user.role === "admin" && role !== "admin") {
      const check = confirm(`You are about to demote ${user.name} from Global Admin to User. *THIS IS A MAJOR DECISION!*\n\nThey will lose all of their administrative powers immediately, and will not regain them unless re-promoted by a Global Admin.`);
      if (!check) return;
    }
    await authClient.admin.updateUser({ userId: user.id, data: { name: (name.trim() !== user.name.trim() ? name.trim() : undefined), email: (email.trim().toLowerCase() !== user.email.trim().toLowerCase() ? email.trim().toLowerCase() : undefined), role: (role.trim() !== (user.role || "user").trim() ? role.trim() : undefined), emailVerified: (emailVerified !== user.emailVerified ? emailVerified : undefined), readOnly: (readOnly !== user.readOnly ? readOnly : undefined) } });
    window.location.reload();
  }
  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-2 bg-slate-300 dark:bg-slate-800 p-2 rounded-lg mt-2">
      <h1 className="text-xl font-semibold text-center md:text-start"><FontAwesomeIcon icon={faPencil} /> Edit User</h1>
      <div className="flex flex-col gap-1 mx-auto md:mx-0">
        <label className="font-semibold flex justify-between w-75"><p>Name</p> <p className="text-red-400">*</p></label>
        <input className="bg-slate-400 dark:bg-slate-900 w-75 p-1 rounded-lg" value={name} onChange={(e) => setName(e.target.value)} />
      </div>
      <div className="flex flex-col gap-1 mx-auto md:mx-0">
        <label className="font-semibold flex justify-between w-75"><p>Email</p> <p className="text-red-400">*</p></label>
        <input className="bg-slate-400 dark:bg-slate-900 w-75 p-1 rounded-lg" value={email} onChange={(e) => setEmail(e.target.value)} />
      </div>
      <div className="flex flex-col gap-1 mx-auto md:mx-0">
        <label className="font-semibold flex justify-between w-75"><p>Instance Role</p> <p className="text-red-400">*</p></label>
        <select className="bg-slate-400 dark:bg-slate-900 w-75 p-1 rounded-lg" value={role} onChange={(e) => setRole(e.target.value)}>
          <option value="user">User</option>
          <option value="admin">Global Admin</option>
        </select>
      </div>
      <div className="flex gap-1 mx-auto md:mx-0">
        <label className="font-semibold mr-1">Email Verified?</label>
        <input type="checkbox" checked={emailVerified} onChange={(e) => setEmailVerified(e.target.checked)} />
      </div>
      <div className="flex gap-1 mx-auto md:mx-0">
        <label className="font-semibold mr-1">Read-Only?</label>
        <input type="checkbox" checked={readOnly} onChange={(e) => setReadOnly(e.target.checked)} />
      </div>
      <button type="submit" className="bg-violet-300 dark:bg-violet-800 px-2 py-1 rounded-lg w-fit mx-auto md:mx-0 hover:text-sky-500"><FontAwesomeIcon icon={faSave} /> Save</button>
    </form>
  );
}

export function UserPapersList({ origPapers, origInvites, origStaff, invitedPapers, invitingUsers }: { origPapers: { name: string, id: number }[], origInvites: { id: number, role: "reader" | "writer" | "manager", paperID: number, status: "pending" | "declined" | "accepted", inviter: string | null, adminSent: boolean, sentAt: Date }[], origStaff: { role: "manager" | "writer" | "reader", paperID: number, joinedAt: Date }[], invitedPapers: { name: string, id: number }[], invitingUsers: { name: string, id: string }[] }) {
  const [papers, setPapers] = useState<{ name: string, id: number }[]>(origPapers);
  const [staff, setStaff] = useState<{ paperID: number, role: "manager" | "writer" | "reader", joinedAt: Date }[]>(origStaff);
  const [invites, setInvites] = useState<{ id: number, role: "reader" | "writer" | "manager", paperID: number, status: "pending" | "declined" | "accepted", inviter: string | null, adminSent: boolean, sentAt: Date }[]>(origInvites);
  async function decideInvite(id: number, status: boolean) {
    const check = confirm(`You are about to force-${status ? "accept" : "decline"} the user's invite to ${(invitedPapers.find((p) => p.id === invites.find((i) => i.id)!.paperID) || { name: "Unknown Paper" }).name}. Are you sure?`);
    if (!check) return;
    let body;
    try {
      const res = await fetch("/api/admin/invites", { method: "PUT", body: JSON.stringify({ inviteID: id, accepted: status }) });
      body = await res.json();
    } catch (e) {
      console.error(`Error ${status ? "accepting" : "declining"} invite!\n${e}`);
      alert(`Error ${status ? "accepting" : "declining"} invite: unknown (check browser console)`);
      return;
    }
    if (body.error) {
      alert(`Error ${status ? "accepting" : "declining"} invite: ${body.message} (${body.error})`)
      return;
    }
    if (status) {
      const base = [...papers];
      base.push({ id: invites.find((i) => i.id)!.paperID, name: (invitedPapers.find((p) => p.id === invites.find((i) => i.id)!.paperID) || { name: "Unknown Paper" }).name });
      const baseStaff = [...staff];
      baseStaff.push({ paperID: invites.find((i) => i.id)!.paperID, role: invites.find((i) => i.id)!.role, joinedAt: new Date() });
      setStaff(baseStaff);
      setPapers(base);
    }
    const baseInv = [...invites].filter((i) => i.id !== id);
    setInvites(baseInv);
  }
  return (
    <div className="flex flex-col gap-1 bg-slate-300 dark:bg-slate-800 p-2 rounded-lg h-fit">
      <h2 className="text-xl font-semibold text-center md:text-start"><FontAwesomeIcon icon={faNewspaper} /> Papers</h2>
      {papers.map((paper) => <Link href={`/admin/papers/${paper.id}`} key={paper.id} className="flex flex-col">
        <h2 className="text-lg font-semibold hover:text-sky-500"><FontAwesomeIcon icon={faNewspaper} /> <u>{paper.name}</u></h2>
        <RoleParser role={(staff.find((s) => s.paperID === paper.id) || { role: "reader" }).role} />
        <p>Joined: <FontAwesomeIcon icon={faClock} /> {Intl.DateTimeFormat("en-us", { dateStyle: "medium", timeStyle: "short", timeZone: "America/Los_Angeles" }).format((staff.find((s) => s.paperID === paper.id) || { joinedAt: new Date() }).joinedAt)}</p>
      </Link>)}
      {papers.length < 1 && <p className="text-center md:text-start">This user is not a member of any papers!</p>}
      <h2 className="text-xl font-semibold -mb-1 text-center md:text-start"><FontAwesomeIcon icon={faEnvelope} /> Invites</h2>
      {invites.filter((i) => i.status === "pending").map((invite) => <div key={invite.id} className="flex flex-col">
        <Link href={`/admin/papers/${invite.paperID}`} className="flex flex-col">
          <h2 className="text-lg font-semibold hover:text-sky-500"><FontAwesomeIcon icon={faNewspaper} /> <u>{(invitedPapers.find((p) => p.id === invite.paperID) || { name: "Unknown Paper" }).name}</u></h2>
          <RoleParser role={invite.role} />
          <p>Sent At: <FontAwesomeIcon icon={faClock} /> {Intl.DateTimeFormat("en-us", { dateStyle: "medium", timeStyle: "short", timeZone: "America/Los_Angeles" }).format(invite.sentAt)}</p>
        </Link>
        {invitingUsers.find((u) => u.id === invite.inviter) ? <Link href={`/admin/users/${invite.inviter}`}>Sent By: <FontAwesomeIcon icon={invite.adminSent ? faToolbox : faUser} /> <u className="hover:text-sky-500">{invitingUsers.find((u) => u.id === invite.inviter)!.name}</u>{invite.adminSent && <b> (using Global Admin)</b>}</Link> : <p>Sent By: <FontAwesomeIcon icon={invite.adminSent ? faToolbox : faUser} /> <i>Unknown</i>{invite.adminSent && <b> (using Global Admin)</b>}</p>}
        <div className="flex gap-2 mt-1">
          <button type="button" onClick={() => decideInvite(invite.id, true)} className="py-1 px-2 rounded-lg bg-green-300 dark:bg-green-600 hover:text-sky-500"><FontAwesomeIcon icon={faCheck} /> Accept</button>
          <button type="button" onClick={() => decideInvite(invite.id, false)} className="py-1 px-2 rounded-lg bg-red-300 dark:bg-red-600 hover:text-sky-500"><FontAwesomeIcon icon={faX} /> Decline</button>
        </div>
      </div>)}
      {invites.filter((i) => i.status === "pending").length < 1 && <p className="text-center md:text-start">This user has no pending invites!</p>}
    </div>
  );
}

export function ClientTime({ date }: { date: Date }) {
  const formattedDate = new Date(date).toLocaleString(undefined, { year: '2-digit', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' });
  return (<>{formattedDate}</>);
}