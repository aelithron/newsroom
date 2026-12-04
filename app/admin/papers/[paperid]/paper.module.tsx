"use client";
import { faTrash } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";

export function PaperActions({ paper }: { paper: { id: number, name: string } }) {
  async function deletePaper() {
    const check = confirm(`Are you absolutely sure you want to delete "${paper.name}" using admin powers?\nYou won't be able to undo this!!`);
    if (!check) return;
  }
  return (
    <div className="grid grid-cols-2 gap-2 bg-slate-300 dark:bg-slate-800 p-2 rounded-lg">
      <div className="grid grid-cols-2 bg-red-300 dark:bg-red-900/20 rounded-lg col-span-2 p-1 gap-1">
        <h2 className="text-lg text-center font-semibold">DANGER</h2>
        <button onClick={deletePaper} className="bg-red-300 dark:bg-red-600 px-2 py-1 rounded-lg hover:text-sky-500"><FontAwesomeIcon icon={faTrash} /> Delete Paper</button>
      </div>
    </div>
  );
}