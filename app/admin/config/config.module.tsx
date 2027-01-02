"use client";
import { Config } from "@/utils/config";
import { faStar, faTextWidth } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { useState } from "react";
import * as z from "zod";

export function ConfigEditor({ config }: { config: z.output<typeof Config> }) {
  const [nameLengthLimit, setNameLengthLimit] = useState<number>(config.lengthLimits.names);
  const [titleLengthLimit, setTitleLengthLimit] = useState<number>(config.lengthLimits.titles);
  const [emailLengthLimit, setEmailLengthLimit] = useState<number>(config.lengthLimits.emails);
  const [contentsLengthLimit, setContentsLengthLimit] = useState<number>(config.lengthLimits.contents);
  const [createPapers, setCreatePapers] = useState<boolean>(config.features.createPapers);
  const [signUps, setSignUps] = useState<boolean>(config.features.signUps);
  return (
    <form className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
      <div className="flex flex-col gap-3">
        <h2 className="text-xl font-semibold"><FontAwesomeIcon icon={faTextWidth} /> Length Limits</h2>
        <div className="flex flex-col gap-2 mx-auto md:mx-0">
          <label className="font-semibold flex justify-between w-64 mx-auto md:mx-0"><p>Names</p> <p className="text-red-400">*</p></label>
          <input type="number" value={nameLengthLimit} onChange={(e) => setNameLengthLimit(parseInt(e.target.value))} className="bg-slate-300 dark:bg-slate-800 w-64 p-1 rounded-lg mx-auto md:mx-0" />
          <p className="text-center md:text-start text-sm">Max characters in a user&apos;s name or interviewee&apos;s name.</p>
        </div>
        <div className="flex flex-col gap-2 mx-auto md:mx-0">
          <label className="font-semibold flex justify-between w-64 mx-auto md:mx-0"><p>Titles</p> <p className="text-red-400">*</p></label>
          <input type="number" value={titleLengthLimit} onChange={(e) => setTitleLengthLimit(parseInt(e.target.value))} className="bg-slate-300 dark:bg-slate-800 w-64 p-1 rounded-lg mx-auto md:mx-0" />
          <p className="text-center md:text-start text-sm">Max characters in paper names, article titles, and interview questions.</p>
        </div>
        <div className="flex flex-col gap-2 mx-auto md:mx-0">
          <label className="font-semibold flex justify-between w-64 mx-auto md:mx-0"><p>Email Addresses</p> <p className="text-red-400">*</p></label>
          <input type="number" value={emailLengthLimit} onChange={(e) => setEmailLengthLimit(parseInt(e.target.value))} className="bg-slate-300 dark:bg-slate-800 w-64 p-1 rounded-lg mx-auto md:mx-0" />
          <p className="text-center md:text-start text-sm">Max characters in email addresses (auth and invites).</p>
        </div>
        <div className="flex flex-col gap-2 mx-auto md:mx-0">
          <label className="font-semibold flex justify-between w-64 mx-auto md:mx-0"><p>Contents</p> <p className="text-red-400">*</p></label>
          <input type="number" value={contentsLengthLimit} onChange={(e) => setContentsLengthLimit(parseInt(e.target.value))} className="bg-slate-300 dark:bg-slate-800 w-64 p-1 rounded-lg mx-auto md:mx-0" />
          <p className="text-center md:text-start text-sm">Max characters in an article body or interview response (per-question).</p>
        </div>
      </div>
      <div className="flex flex-col gap-3">
        <h2 className="text-xl font-semibold"><FontAwesomeIcon icon={faStar} /> Features</h2>
        <div className="flex flex-col gap-2 mx-auto md:mx-0">
          <div className="flex gap-2">
            <label className="font-semibold text-center md:text-start">Enable Paper Creation?</label>
            <input type="checkbox" checked={createPapers} onChange={(e) => setCreatePapers(e.target.checked)} />
          </div>
          <p className="text-center md:text-start text-sm">Can users create new papers?</p>
        </div>
        <div className="flex flex-col gap-2 mx-auto md:mx-0">
          <div className="flex gap-2">
            <label className="font-semibold text-center md:text-start">Enable User Sign-Ups?</label>
            <input type="checkbox" checked={signUps} onChange={(e) => setSignUps(e.target.checked)} />
          </div>
          <p className="text-center md:text-start text-sm">Can users sign themselves up?</p>
        </div>
      </div>
    </form>
  )
}