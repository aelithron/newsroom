"use client";
import { faTrash } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { useRouter } from "next/navigation";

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