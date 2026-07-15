"use client";

import { useQuery } from "convex/react";
import { useParams } from "next/navigation";
import { Id } from "@/convex/_generated/dataModel";
import { api } from "@/convex/_generated/api";
import DeleteNoteButton from "./delete-note-button";
import ReactMarkdown from "react-markdown";
import { Button } from "@/components/ui/button";
import { Copy, Check, FileText } from "lucide-react";
import { useState } from "react";

export default function NotesPage() {
  const { noteId } = useParams<{ noteId: Id<"notes"> }>();
  const note = useQuery(api.notes.getNote, {
    noteId,
  });
  const [copied, setCopied] = useState(false);

  if (!note) {
    return null;
  }

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(note.text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch (err) {
      console.error("Failed to copy note: ", err);
    }
  };

  const isSummary = note.text.startsWith("[Summary of ");
  const isQA = note.text.startsWith("Question:");

  let noteBadge = "Personal Note";
  if (isSummary) {
    noteBadge = "AI Document Summary";
  } else if (isQA) {
    noteBadge = "AI Chat Response";
  }

  return (
    <div className="bg-white dark:bg-neutral-900 border border-slate-200 dark:border-neutral-800 rounded-2xl shadow-sm flex flex-col w-full min-h-[400px]">
      {/* Note Header / Toolbar */}
      <div className="flex justify-between items-center px-6 py-4 border-b border-slate-100 dark:border-neutral-800">
        <div className="flex items-center gap-2">
          <FileText className="w-4 h-4 text-cyan-500" />
          <span className="text-xs font-semibold uppercase tracking-wider text-cyan-600 dark:text-cyan-400 bg-cyan-500/10 px-2 py-0.5 rounded-full">
            {noteBadge}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="sm"
            className="text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200 flex items-center gap-2"
            onClick={handleCopy}
          >
            {copied ? (
              <>
                <Check className="w-4 h-4 text-green-500" />
                <span className="text-green-500">Copied!</span>
              </>
            ) : (
              <>
                <Copy className="w-4 h-4" />
                <span>Copy</span>
              </>
            )}
          </Button>
          <DeleteNoteButton noteId={note._id} />
        </div>
      </div>

      {/* Note Content */}
      <div className="p-6 flex-grow overflow-y-auto max-h-[calc(100vh-280px)]">
        <div className="prose dark:prose-invert max-w-none text-slate-800 dark:text-neutral-200 leading-relaxed text-base">
          <ReactMarkdown>{note.text}</ReactMarkdown>
        </div>
      </div>
    </div>
  );
}
