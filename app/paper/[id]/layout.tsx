import { PaperHeader } from "@/app/framing.module";
import { ReactNode } from "react";

export default function PaperLayout({ children, params }: { children: ReactNode, params: Promise<{ id: string }> }) {
  return (
    <div className="flex flex-col">
      <PaperHeader params={params} />
      {children}
    </div>
  )
}