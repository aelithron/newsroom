"use client";
import { faClock, faEnvelope, faPlus, faSave, faTrash, faUserMinus, faUserPlus, faUsers, faSnowflake } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { useRouter } from "next/navigation";
import { Dispatch, SetStateAction, SubmitEvent, useState } from "react";
import crypto from "crypto";
import Link from "next/link";
import { RoleParser } from "@/app/ui.module";
import { ClientTime } from "@/app/clientui.module";

export function PaperActions({ paper }: { paper: { id: number, name: string, frozen: boolean } }) {
  const router = useRouter();
  async function deletePaper() {
    const check = confirm(`Are you absolutely sure you want to delete "${paper.name}" using admin powers?\nYou won't be able to undo this!!`);
    if (!check) return;
    let body;
    try {
      const res = await fetch("/api/admin/paper", { method: "DELETE", body: JSON.stringify({ paperID: paper.id }) });
      body = await res.json();
    } catch (e) {
      console.error(`Error deleting the paper!\n${e}`);
      alert(`Error deleting the paper: unknown (check browser console)`);
      return;
    }
    if (body.error) {
      alert(`Error deleting the paper: ${body.message} (${body.error})`);
      return;
    }
    router.push("/admin/papers");
  }
  async function toggleFreeze() {
    let body;
    try {
      const res = await fetch("/api/admin/paper", { method: "PATCH", body: JSON.stringify({ paperID: paper.id, frozen: !paper.frozen }) });
      body = await res.json();
    } catch (e) {
      console.error(`Error editing the paper!\n${e}`);
      alert(`Error editing the paper: unknown (check browser console)`);
      return;
    }
    if (body.error) {
      alert(`Error editing the paper: ${body.message} (${body.error})`);
      return;
    }
    window.location.reload();
  }
  return (
    <div className="grid grid-cols-2 gap-2 mt-1">
      <button onClick={toggleFreeze} className="bg-sky-300 dark:bg-sky-600 hover:text-sky-400 px-2 py-1 rounded-lg"><FontAwesomeIcon icon={faSnowflake} /> {!paper.frozen ? "Freeze" : "Unfreeze"}</button>
      <div className="grid grid-cols-2 bg-red-300 dark:bg-red-900/20 rounded-lg col-span-2 p-1 gap-1">
        <h2 className="text-lg text-center font-semibold">DANGER</h2>
        <button onClick={deletePaper} className="bg-red-300 dark:bg-red-600 px-2 py-1 rounded-lg hover:text-sky-500"><FontAwesomeIcon icon={faTrash} /> Delete Paper</button>
      </div>
    </div>
  );
}

export function AdminStaffUI({ paper, adminID }: { paper: { id: number, name: string, staff: { userID: string, role: "manager" | "writer" | "reader", joinedAt: Date }[], memberships: { id: string, name: string, image: string | null, email: string }[], invites: { email: string, id: number, role: "reader" | "writer" | "manager", paperID: number, status: "pending" | "declined" | "accepted", inviter: string | null, adminSent: boolean, sentAt: Date }[] }, adminID: string }) {
  const [allStaff, setAllStaff] = useState<{ userID: string, role: "manager" | "writer" | "reader", joinedAt: Date }[]>(paper.staff);
  const [invites, setInvites] = useState<{ email: string, id: number, role: "reader" | "writer" | "manager", paperID: number, status: "pending" | "declined" | "accepted", inviter: string | null, adminSent: boolean, sentAt: Date }[]>(paper.invites);
  const [addFormShown, setAddFormShown] = useState<boolean>(false);
  return (
    <div className="flex flex-col gap-1 bg-slate-300 dark:bg-slate-800 p-2 rounded-lg">
      <div className="flex gap-2 mx-auto md:mx-0">
        <h1 className="text-lg font-semibold"><FontAwesomeIcon icon={faUsers} /> Staff</h1>
        <button onClick={() => setAddFormShown(!addFormShown)} className="bg-violet-300 dark:bg-violet-800 py-1 px-2 rounded-lg hover:text-sky-500"><FontAwesomeIcon icon={faUserPlus} /> Add Staff</button>
      </div>
      {addFormShown && <AddStaffForm paperID={paper.id} setAddFormShown={setAddFormShown} invites={invites} setInvites={setInvites} adminID={adminID} />}
      <div className="flex flex-col my-1 gap-2">
        {allStaff.filter((s) => s.role === "manager").map((staff) => <StaffCard key={staff.userID} userID={staff.userID} role={staff.role} joinedAt={staff.joinedAt} paper={paper} staff={allStaff} setStaff={setAllStaff} />)}
        {allStaff.filter((s) => s.role === "writer").map((staff) => <StaffCard key={staff.userID} userID={staff.userID} role={staff.role} joinedAt={staff.joinedAt} paper={paper} staff={allStaff} setStaff={setAllStaff} />)}
        {allStaff.filter((s) => s.role === "reader").map((staff) => <StaffCard key={staff.userID} userID={staff.userID} role={staff.role} joinedAt={staff.joinedAt} paper={paper} staff={allStaff} setStaff={setAllStaff} />)}
      </div>
      {allStaff.length < 1 && <div className="flex flex-col -mt-3">
        <p>There are no staff on this paper! This likely means one of the following happened:</p>
        <p>- All staff deleted their Newsroom accounts</p>
        <p>- A Global Admin removed all staff from the paper</p>
      </div>}
      <h1 className="text-lg font-semibold text-center md:text-left"><FontAwesomeIcon icon={faEnvelope} /> Invites</h1>
      {invites.filter((i) => i.status === "pending").map((invite) => <div key={invite.email} className="flex flex-col -mt-1">
        <p className="text-lg font-semibold">{invite.email}</p>
        <RoleParser role={invite.role} />
        <p>Sent At: <FontAwesomeIcon icon={faClock} /> <ClientTime date={invite.sentAt} /></p>
      </div>)}
      {invites.filter((i) => i.status === "pending").length < 1 && <p className="-mt-1">There are no invites on this paper!</p>}
    </div>
  );
}
function StaffCard({ userID, role, joinedAt, paper, staff, setStaff }: { userID: string, role: "manager" | "writer" | "reader", joinedAt: Date, paper: { name: string, id: number, memberships: { id: string, name: string, image: string | null, email: string }[]; }, staff: { userID: string, role: "manager" | "writer" | "reader", joinedAt: Date }[], setStaff: Dispatch<SetStateAction<{ userID: string, role: "manager" | "writer" | "reader", joinedAt: Date }[]>> }) {
  const user = paper.memberships.find((user) => user.id === userID);
  if (!user) return null;
  const gravatarURL = `https://gravatar.com/avatar/${crypto.createHash("sha256").update(user.email.toLowerCase().trim()).digest("hex")}?d=initials&initials=${user.name.split(" ").map((a) => a.substring(0, 1)).join("")}`;
  async function handleDelete() {
    const check = confirm(`Are you sure you want to remove "${user!.name}" from "${paper.name}" using admin powers?\nThey are currently a ${role} of this paper.\nThey won't be able to access the paper unless re-added by a manager of the paper or a Global Admin.`);
    if (!check) return;
    let body;
    try {
      const res = await fetch("/api/admin/paper/staff", { method: "DELETE", body: JSON.stringify({ paperID: paper.id, userID: user!.id }) });
      body = await res.json();
    } catch (e) {
      console.error(`Error removing the user!\n${e}`);
      alert(`Error removing the user: unknown (check browser console)`);
      return;
    }
    if (body.error) {
      alert(`Error removing the user: ${body.message} (${body.error})`)
      return;
    }
    const base = [...staff].filter((s) => s.userID !== userID);
    setStaff(base);
  }
  return (
    <div className="flex gap-2">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <Link href={`/admin/users/${user.id}`}><img src={user.image || gravatarURL} alt="Profile Picture" width={80} height={80} className="rounded-lg" referrerPolicy="no-referrer" /></Link>
      <div className="flex flex-col">
        <div className="flex gap-2">
          <Link href={`/admin/users/${user.id}`} className="text-lg font-semibold underline hover:text-sky-500">{user.name}</Link>
          <button onClick={handleDelete} className="hover:text-sky-500"><FontAwesomeIcon icon={faUserMinus} /></button>
        </div>
        <EditStaffRole paperID={paper.id} userID={user.id} curRole={role} staff={staff} setStaff={setStaff} />
        <p>Joined: <FontAwesomeIcon icon={faClock} /> <ClientTime date={joinedAt} /></p>
      </div>
    </div>
  )
}
function EditStaffRole({ paperID, userID, curRole, staff, setStaff }: { paperID: number, userID: string, curRole: "manager" | "writer" | "reader", staff: { userID: string, role: "manager" | "writer" | "reader", joinedAt: Date }[], setStaff: Dispatch<SetStateAction<{ userID: string, role: "manager" | "writer" | "reader", joinedAt: Date }[]>> }) {
  const [edited, setEdited] = useState<boolean>(false);
  const [role, setRole] = useState<string>(curRole);
  async function handleSubmit(e: SubmitEvent) {
    e.preventDefault();
    let body;
    try {
      const res = await fetch("/api/admin/paper/staff", { method: "PATCH", body: JSON.stringify({ paperID, userID, role }) });
      body = await res.json();
    } catch (e) {
      console.error(`Error editing the user's role!\n${e}`);
      alert(`Error editing the user's role: unknown (check browser console)`);
      return;
    }
    if (body.error) {
      alert(`Error editing the user's role: ${body.message} (${body.error})`)
      return;
    }
    setEdited(false);
    if (!body.changeFlag) {
      const base = [...staff].filter((s) => s.userID !== userID);
      base.push({ userID, role: role as "manager" | "writer" | "reader", joinedAt: new Date() });
      setStaff(base);
    }
  }
  function handleRoleChange(newVal: string) {
    setRole(newVal);
    setEdited(true);
  }
  return (
    <form className="flex flex-col gap-1" onSubmit={handleSubmit}>
      <div className="flex gap-1 items-center">
        <p>Role:</p>
        <select value={role} onChange={(e) => handleRoleChange(e.target.value)} className="bg-slate-400 dark:bg-slate-900 rounded-lg p-2 w-30">
          <option value="reader">Reader</option>
          <option value="writer">Writer</option>
          <option value="manager">Manager</option>
        </select>
        {edited && <button type="submit" className="p-1 rounded-lg bg-violet-300 dark:bg-violet-800 ml-1 hover:text-sky-500"><FontAwesomeIcon icon={faSave} /></button>}
      </div>
    </form>
  );
}
function AddStaffForm({ paperID, setAddFormShown, invites, setInvites, adminID }: { paperID: number, setAddFormShown: Dispatch<SetStateAction<boolean>>, invites: { email: string, id: number, role: "reader" | "writer" | "manager", paperID: number, status: "pending" | "declined" | "accepted", inviter: string | null, adminSent: boolean, sentAt: Date }[], setInvites: Dispatch<SetStateAction<{ email: string, id: number, role: "reader" | "writer" | "manager", paperID: number, status: "pending" | "declined" | "accepted", inviter: string | null, adminSent: boolean, sentAt: Date }[]>>, adminID: string }) {
  const [email, setEmail] = useState<string>("");
  const [role, setRole] = useState<"manager" | "writer" | "reader" | "unselected">("unselected");
  const [mode, setMode] = useState<"invite" | "force">("invite");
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
      const res = await fetch("/api/admin/paper/staff", { method: "POST", body: JSON.stringify({ paperID, email: email.trim().toLowerCase(), role, mode }) });
      body = await res.json();
    } catch (e) {
      console.error(`Error ${mode === "force" ? "adding" : "inviting"} the user!\n${e}`);
      alert(`Error ${mode === "force" ? "adding" : "inviting"} the user: unknown (check browser console)`);
      return;
    }
    if (body.error) {
      alert(`Error ${mode === "force" ? "adding" : "inviting"} the user: ${body.message} (${body.error})`)
      return;
    }
    if (mode === "invite") {
      const base = [...invites];
      base.push({ id: parseInt(body.inviteID), email: email.trim().toLowerCase(), role, status: "pending", adminSent: true, inviter: adminID, paperID, sentAt: new Date() });
      setInvites(base);
      setAddFormShown(false);
      return;
    }
    window.location.reload();
  }
  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-2 p-2 rounded-lg bg-slate-400/70 dark:bg-slate-900/70 mb-2">
      <h1 className="font-semibold text-lg"><FontAwesomeIcon icon={faUserPlus} /> Add Staff</h1>
      <label className="font-semibold flex justify-between w-81 mx-auto md:mx-0"><p>Mode</p> <p className="text-red-400">*</p></label>
      <div className="flex gap-2">
        <button type="button" onClick={() => setMode("invite")} className={`hover:text-sky-500 p-1 rounded-lg ${mode === "invite" ? "bg-violet-300 dark:bg-violet-900" : "bg-violet-200 dark:bg-violet-950"}`}><FontAwesomeIcon icon={faEnvelope} /> Invite</button>
        <button type="button" onClick={() => setMode("force")} className={`hover:text-sky-500 p-1 rounded-lg ${mode === "force" ? "bg-violet-300 dark:bg-violet-900" : "bg-violet-200 dark:bg-violet-950"}`}><FontAwesomeIcon icon={faPlus} /> Force-Add</button>
      </div>
      <label className="font-semibold flex justify-between w-81 mx-auto md:mx-0"><p>Email</p> <p className="text-red-400">*</p></label>
      <input className="bg-slate-300 dark:bg-slate-800 w-81 p-1 rounded-lg mx-auto md:mx-0" type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
      <label className="font-semibold flex justify-between w-81 mx-auto md:mx-0"><p>Role</p> <p className="text-red-400">*</p></label>
      <select className="bg-slate-300 dark:bg-slate-800 w-81 p-1 rounded-lg mx-auto md:mx-0" value={role} onChange={(e) => setRole(e.target.value as "manager" | "reader" | "writer")}>
        <option value="unselected" disabled={true}>-- Select a Role --</option>
        <option value="reader">Reader</option>
        <option value="writer">Writer</option>
        <option value="manager">Manager</option>
      </select>
      <button type="submit" className="bg-violet-300 dark:bg-violet-800 py-1 px-2 mt-1 rounded-lg w-fit mx-auto md:mx-0 hover:text-sky-500"><FontAwesomeIcon icon={mode === "force" ? faPlus : faEnvelope} /> {mode === "force" ? "Add Staff" : "Invite Staff"}</button>
    </form>
  );
}