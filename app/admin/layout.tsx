import { AdminHeader } from "@/app/framing.module";
import { ReactNode } from "react";

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex flex-col">
      <AdminHeader />
      {children}
    </div>
  )
}