import { FrozenPaper, PaperHeader } from "@/app/framing.module";
import { ReactNode, Suspense } from "react";

export default function PaperLayout({ children, params }: { children: ReactNode, params: Promise<{ id: string }> }) {
  return (
    <div className="flex flex-col">
      <Suspense>
        <FrozenPaper params={params} />
      </Suspense>
      <PaperHeader params={params} />
      {children}
    </div>
  )
}