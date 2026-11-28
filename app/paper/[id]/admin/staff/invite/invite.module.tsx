"use client";
import { SubmitEvent, useState } from "react";

export default function InviteMgr({ paperID, inviter, origInvites }: { paperID: number, inviter: string, origInvites: { paperID: number, id: number, email: string, role: "reader" | "writer" | "manager", status: "pending" | "declined" | "accepted", inviter: string | null }[] }) {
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
      const res = await fetch("/api/paper/staff/invite", { method: "POST", body: JSON.stringify({ paperID, email: email.trim().toLowerCase(), role }) });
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
  }
  return (
    <div className="flex flex-col gap-2">
      <form onSubmit={handleSubmit} className="flex flex-col gap-2">
      </form>
    </div>
  )
}