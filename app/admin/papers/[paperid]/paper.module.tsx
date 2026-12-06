"use client";
import { faSave, faTrash, faUserMinus } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { useRouter } from "next/navigation";
import { SubmitEvent, useState } from "react";

export function PaperActions({ paper }: { paper: { id: number, name: string } }) {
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
      alert(`Error deleting the paper: ${body.message} (${body.error})`)
      return;
    }
    router.push("/admin/papers");
  }
  return (
    <div className="grid grid-cols-2 gap-2">
      <div className="grid grid-cols-2 bg-red-300 dark:bg-red-900/20 rounded-lg col-span-2 p-1 gap-1">
        <h2 className="text-lg text-center font-semibold">DANGER</h2>
        <button onClick={deletePaper} className="bg-red-300 dark:bg-red-600 px-2 py-1 rounded-lg hover:text-sky-500"><FontAwesomeIcon icon={faTrash} /> Delete Paper</button>
      </div>
    </div>
  );
}

export function RemoveStaff({ user, paper, role }: { user: { id: string, name: string }, paper: { id: number, name: string }, role: string }) {
  async function handleClick() {
    const check = confirm(`Are you sure you want to remove "${user.name}" from "${paper.name}" using admin powers?\nThey are currently a ${role} of this paper.\nThey won't be able to access the paper unless re-added by a manager of the paper or a Global Admin.`);
    if (!check) return;
    let body;
    try {
      const res = await fetch("/api/admin/paper/staff", { method: "DELETE", body: JSON.stringify({ paperID: paper.id, userID: user.id }) });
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
    window.location.reload();
  }
  return (<button onClick={handleClick} className="hover:text-sky-500"><FontAwesomeIcon icon={faUserMinus} /></button>);
}
export function EditStaffRole({ paperID, userID, curRole }: { paperID: number, userID: string, curRole: "manager" | "writer" | "reader" }) {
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