"use client";
import { authClient } from "@/utils/auth-client";
import { faHammer, faMagnifyingGlass } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { useRouter } from "next/navigation";
import { useState } from "react";

type UserInfo = { id: string, role: string | null, banned: boolean | null }
export default function UserActions({ user }: { user: UserInfo }) {
  const router = useRouter();
  const [dialog, setDialog] = useState< "ban" | null>(null);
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
    <div className="flex flex-col gap-2 p-2 bg-slate-300 dark:bg-slate-800 rounded-lg">
      <div className="flex gap-2 justify-center">
        <button onClick={() => setDialog("ban")} className="py-1 px-2 col-span-3 rounded-lg bg-red-300 dark:bg-red-600 hover:text-sky-500"><FontAwesomeIcon icon={faHammer} /> {user.banned ? "Unban" : "Ban"}</button>
        <button onClick={() => startImpersonating()} className="p-1 px-2 col-span-5 rounded-lg bg-amber-300 dark:bg-amber-600 hover:text-sky-500"><FontAwesomeIcon icon={faMagnifyingGlass} /> Impersonate</button>
      </div>
      {(dialog === "ban" && !user.banned) && <BanDialog user={user} />}
      {(dialog === "ban" && user.banned) && <UnbanDialog user={user} />}
    </div>
  );
}
function BanDialog({ user }: { user: UserInfo }) {
  return (
    <div className="flex flex-col gap-2">
      <h1 className="text-lg font-semibold">Ban User</h1>
    </div>
  );
}
function UnbanDialog({ user }: { user: UserInfo }) {
  return (
    <div className="flex flex-col gap-2">
      <h1 className="text-lg font-semibold">Unban User</h1>

    </div>
  );
}