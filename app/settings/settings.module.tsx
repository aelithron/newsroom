"use client";
import { SubmitEvent } from "react";

export function SettingsForm({ user }: { user: { name: string, email: string, emailVerified: boolean, image: string | null, readOnly: boolean | null,  } }) {
  async function handleSubmit(e: SubmitEvent) {
    e.preventDefault();
  }
  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-2">

    </form>
  );
}