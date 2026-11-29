"use client";
import { authClient } from "@/utils/auth-client";
import { faHammer, faMagnifyingGlass } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { useRouter } from "next/navigation";
import { useState } from "react";

type UserInfo = { id: string, email: string, image: string | null, role: string | null, banned: boolean | null }
export default function UserActions({ user }: { user: UserInfo }) {
  const router = useRouter();
  const [dialog, setDialog] = useState<"ban" | null>(null);
  async function startImpersonating() {
    if (user.role === "admin") {
      alert("You can't impersonate an admin!");
      return;
    }
    await authClient.admin.impersonateUser({ userId: user.id });
    router.push("/");
    window.location.reload();
  }
  return (
    <div className="flex flex-col gap-2">
      <div className="flex gap-2 justify-center p-2 bg-slate-300 dark:bg-slate-800 rounded-b-lg">
        <button onClick={() => setDialog("ban")} className="py-1 px-2 col-span-3 rounded-lg bg-red-300 dark:bg-red-600 hover:text-sky-500"><FontAwesomeIcon icon={faHammer} /> {user.banned ? "Unban" : "Ban"}</button>
        <button onClick={() => startImpersonating()} className="p-1 px-2 col-span-5 rounded-lg bg-amber-300 dark:bg-amber-600 hover:text-sky-500"><FontAwesomeIcon icon={faMagnifyingGlass} /> Impersonate</button>
      </div>
      {(dialog === "ban" && !user.banned) && <BanDialog user={user} />}
      {(dialog === "ban" && user.banned) && <UnbanDialog user={user} />}
    </div>
  );
}
function BanDialog({ user }: { user: UserInfo }) {
  const [reason, setReason] = useState<string>("");
  const [permanent, setPermanent] = useState<boolean>(true);
  const startingDate = new Date();
  startingDate.setDate(startingDate.getDate() + 7);
  const [expiresAt, setExpiresAt] = useState<string>(new Date(startingDate.getTime() - (startingDate.getTimezoneOffset() * 60000)).toISOString().slice(0, 16));
  async function issueBan() {

  }
  return (
    <form className="flex flex-col gap-2 p-2 bg-slate-300 dark:bg-slate-800 rounded-lg">
      <h1 className="text-lg font-semibold text-center">Ban User</h1>
      <div className="flex flex-col gap-1 mx-auto">
        <label className="font-semibold flex justify-between w-75"><p>Reason</p> <p className="text-red-400">*</p></label>
        <textarea rows={6} className="bg-slate-400 dark:bg-slate-900 w-75 p-1 rounded-lg" value={reason} onChange={(e) => setReason(e.target.value)} />
      </div>
      <div className="flex flex-col gap-1 mx-auto">
        <label className="font-semibold flex justify-between w-75"><p>Duration</p> <p className="text-red-400">*</p></label>
        {!permanent && <input type="datetime-local" className="bg-slate-400 dark:bg-slate-900 w-75 p-1 rounded-lg" value={expiresAt} onChange={(e) => setExpiresAt(e.target.value)} min={new Date(new Date().getTime() - (new Date().getTimezoneOffset() * 60000)).toISOString().slice(0, 16)} />}
        <div className="flex gap-2 items-center">
          <label className="font-semibold">Permanent?</label>
          <input type="checkbox" checked={permanent} onChange={(e) => setPermanent(e.target.checked)} />
        </div>
      </div>
      <button type="submit" className="px-2 py-1 mt-2 rounded-lg bg-red-300 dark:bg-red-700 w-fit mx-auto hover:text-sky-500"><FontAwesomeIcon icon={faHammer} /> Issue Ban</button>
    </form>
  );
}
function UnbanDialog({ user }: { user: UserInfo }) {
  return (
    <div className="flex flex-col gap-2">
      <h1 className="text-lg font-semibold">Unban User</h1>

    </div>
  );
}