"use client";

import { api } from "@/convex/_generated/api";
import { Id } from "@/convex/_generated/dataModel";
import { useQuery, useMutation } from "convex/react";
import { QuestionForm } from "./question-form";
import ReactMarkdown from "react-markdown";
import { useEffect, useRef, useState } from "react";
import { useToast } from "@/components/ui/use-toast";
import { Button } from "@/components/ui/button";
import { NotebookPen, Check } from "lucide-react";

function SaveChatToNotesButton({ chatText }: { chatText: string }) {
  const user = useQuery(api.user.getUser);
  const createNote = useMutation(api.notes.createNote);
  const { toast } = useToast();
  const [isSaved, setIsSaved] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const handleSave = async () => {
    if (user && !user.isPremium && user.notes >= 10) {
      toast({
        variant: "destructive",
        title: "Limit reached",
        description: "You have reached the free limit of 10 notes. Upgrade to premium to add more.",
      });
      return;
    }

    try {
      setIsSaving(true);
      await createNote({ text: chatText });
      setIsSaved(true);
      toast({
        title: "Saved to Notes",
        description: "This answer has been saved to your Notes.",
      });
      setTimeout(() => setIsSaved(false), 3000);
    } catch (err) {
      toast({
        variant: "destructive",
        title: "Failed to save",
        description: "An error occurred while saving the note.",
      });
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <Button
      variant="ghost"
      size="icon"
      className="h-8 w-8 text-cyan-600 dark:text-cyan-400 hover:bg-cyan-50 dark:hover:bg-cyan-950/30"
      onClick={handleSave}
      disabled={isSaving || isSaved}
      title="Save to Notes"
    >
      {isSaved ? (
        <Check className="h-4 w-4 text-green-500" />
      ) : (
        <NotebookPen className="h-4 w-4" />
      )}
    </Button>
  );
}

export default function ChatPanel({
  documentId,
}: {
  documentId: Id<"documents">;
}) {
  const chats = useQuery(api.chats.getChatsForDocument, { documentId });
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom when new messages arrive or content updates
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chats]);

  return (
    <div className="border flex flex-col gap-2 p-6 justify-between">
      <div className="overflow-y-auto h-[calc(100vh-340px)] space-y-2">
        <div className="bg-white border dark:bg-gray-900/90 rounded p-3">
          AI : Ask any questions related to your pdf
        </div>

        {chats?.map((chat, index) => (
          <div
            className={`whitespace-pre-line border p-3 rounded-xl ${chat.isHuman ? "bg-slate-100 dark:bg-slate-900/50 text-right" : "bg-white dark:bg-gray-900/90"}`}
            key={chat._id}
          >
            {chat.isHuman ? (
              <div className="flex justify-end">
                <p className="font-bold text-gray-500">
                  YOU :{" "}
                  <span className="font-medium text-gray-950 dark:text-white">
                    {chat.text}
                  </span>
                </p>
              </div>
            ) : (
              <div className="flex flex-col gap-1 justify-start p-1 text-base">
                <div className="flex justify-between items-center">
                  <p className="text-cyan-500">AI : </p>
                  {chat.text !== "" && (
                    <SaveChatToNotesButton chatText={chat.text} />
                  )}
                </div>
                {chat.text === "" ? (
                  <div className="flex items-center gap-1 text-gray-500">
                    <span>Generating response</span>
                    <span className="flex gap-1">
                      <span className="animate-bounce" style={{ animationDelay: '0ms' }}>.</span>
                      <span className="animate-bounce" style={{ animationDelay: '150ms' }}>.</span>
                      <span className="animate-bounce" style={{ animationDelay: '300ms' }}>.</span>
                    </span>
                  </div>
                ) : (
                  <ReactMarkdown>{chat.text}</ReactMarkdown>
                )}
              </div>
            )}
          </div>
        ))}
        <div ref={messagesEndRef} />
      </div>

      <div className="flex gap-1">
        <QuestionForm documentId={documentId} />
      </div>
    </div>
  );
}
