"use client";

import { useQuery } from "convex/react";
import CreateNoteButton from "./create-note-button";
import { api } from "@/convex/_generated/api";
import Link from "next/link";
import { useParams } from "next/navigation";
import { Id } from "@/convex/_generated/dataModel";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
} from "@/components/ui/card";
import Image from "next/image";
import { Skeleton } from "@/components/ui/skeleton";
import { StickyNote } from "lucide-react";

export default function NotesLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = useQuery(api.user.getUser);
  const notes = useQuery(api.notes.getNotes);
  const { noteId } = useParams<{ noteId: Id<"notes"> }>();

  return (
    <main className="space-y-6 w-full px-6">
      <div className="flex justify-between">
        <div className="flex flex-col gap-2 justify-center">
          <h1 className="font-bold text-3xl text-cyan-500">My Notes</h1>
          {user?.isPremium === false && (
            <span className="text-md text-gray-200">
              <span className="text-cyan-500 font-semibold">
                {10 - user?.notes}
              </span>{" "}
              notes available to upload. Upgrade to use more
            </span>
          )}
        </div>
        <CreateNoteButton />
      </div>
      {!notes && (
        <div className="flex gap-10">
          <div className="w-[300px] space-y-4">
            <Skeleton className="h-[20px] w-full" />
            <Skeleton className="h-[20px] w-full" />
            <Skeleton className="h-[20px] w-full" />
            <Skeleton className="h-[20px] w-full" />
          </div>
          <div className="flex-1">
            <Skeleton className="w-full h-[400px]" />
          </div>
        </div>
      )}

      {notes && notes.length === 0 && <NoNotes />}

      {notes && notes.length > 0 && (
        <div className="flex gap-8 items-start w-full">
          {/* Sidebar */}
          <div className="w-[300px] flex-shrink-0 flex flex-col gap-3 max-h-[calc(100vh-220px)] overflow-y-auto pr-2 border-r border-slate-200 dark:border-neutral-800">
            {notes.map((note) => {
              const isActive = note._id === noteId;
              const lines = note.text.split("\n");
              
              // Extract a clean title and preview
              const firstLine = lines[0] || "Untitled Note";
              const isSummary = firstLine.startsWith("[Summary of ");
              const isQA = firstLine.startsWith("Question:");
              
              let cleanTitle = firstLine;
              if (isSummary) {
                cleanTitle = firstLine.replace(/^\[Summary of (.*)\]:/, "$1 Summary");
              } else if (isQA) {
                cleanTitle = firstLine.replace(/^Question:\s*/, "");
              }
              
              cleanTitle = cleanTitle.substring(0, 32) + (cleanTitle.length > 32 ? "..." : "");
              
              const remainingText = lines.slice(1).join(" ").trim() || note.text;
              const cleanPreview = remainingText.substring(0, 60) + (remainingText.length > 60 ? "..." : "");

              return (
                <Link
                  href={`/dashboard/notes/${note._id}`}
                  key={note._id}
                  className={`flex gap-3 p-3.5 rounded-xl border transition-all text-left group ${
                    isActive
                      ? "bg-cyan-500/10 border-cyan-500/30 text-cyan-700 dark:text-cyan-400 shadow-sm shadow-cyan-500/5"
                      : "bg-white dark:bg-neutral-900 border-slate-200 dark:border-neutral-850 hover:border-slate-300 dark:hover:border-neutral-700 hover:bg-slate-50 dark:hover:bg-neutral-800/40"
                  }`}
                >
                  <div className={`mt-0.5 p-1.5 rounded-lg flex items-center justify-center h-8 w-8 flex-shrink-0 ${
                    isActive 
                      ? "bg-cyan-500/20 text-cyan-600 dark:text-cyan-400" 
                      : "bg-slate-100 dark:bg-neutral-800 text-slate-500 dark:text-neutral-400 group-hover:text-slate-700 dark:group-hover:text-neutral-300"
                  }`}>
                    <StickyNote className="w-4 h-4" />
                  </div>
                  <div className="flex flex-col gap-0.5 min-w-0 flex-1">
                    <h3 className="font-semibold text-sm truncate text-slate-800 dark:text-slate-100">
                      {cleanTitle}
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2">
                      {cleanPreview}
                    </p>
                  </div>
                </Link>
              );
            })}
          </div>

          {/* Note content */}
          <div className="flex-grow min-w-0">{children}</div>
        </div>
      )}
    </main>
  );
}
function NoNotes() {
  return (
    <div className="flex flex-col items-center  justify-center">
      <Card className="mt-10 w-[350px] flex flex-col gap-4 items-center justify-center">
        <CardHeader>
          <CardDescription className="text-lg">
            You haven&apos;t uploaded a note
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Image
            src="/undraw_add_files_re_v09g.svg"
            alt="upload-in-empty"
            height="150"
            width="150"
          />
        </CardContent>
        <CardFooter>
          <CreateNoteButton />
        </CardFooter>
      </Card>
    </div>
  );
}
