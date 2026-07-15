"use client";

import { api } from "@/convex/_generated/api";
import { Id } from "@/convex/_generated/dataModel";
import { useQuery, useMutation } from "convex/react";
import ChatPanel from "./chat-panel";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Skeleton } from "@/components/ui/skeleton";
import DeleteDocumentButton from "./delete-document-button";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/use-toast";
import { NotebookPen } from "lucide-react";
import { useState } from "react";

export default function DocumentPage({
  params,
}: {
  params: { documentId: Id<"documents"> };
}) {
  const document = useQuery(api.documents.getDocument, {
    documentId: params.documentId,
  });
  const user = useQuery(api.user.getUser);
  const createNote = useMutation(api.notes.createNote);
  const { toast } = useToast();
  const [isSavingSummary, setIsSavingSummary] = useState(false);

  if (!document) {
    return (
      <div className="flex flex-col gap-5 items-start px-12 w-full h-[calc(100dvh-72px)] justify-center">
        <Skeleton className="h-16 w-1/2" />
        <div className="flex flex-col space-y-3 w-3/4">
          <Skeleton className="h-[300px] w-full rounded-md" />
        </div>
        <Skeleton className="h-16 w-1/2" />
      </div>
    );
  }

  const handleSaveSummaryToNotes = async () => {
    if (!document.description) return;

    if (user && !user.isPremium && user.notes >= 10) {
      toast({
        variant: "destructive",
        title: "Limit reached",
        description: "You have reached the free limit of 10 notes. Upgrade to premium to add more.",
      });
      return;
    }

    try {
      setIsSavingSummary(true);
      await createNote({
        text: `[Summary of ${document.title}]:\n\n${document.description}`,
      });
      toast({
        title: "Saved to Notes",
        description: "The document summary has been saved to your Notes.",
      });
    } catch (err) {
      toast({
        variant: "destructive",
        title: "Failed to save",
        description: "An error occurred while saving the summary.",
      });
    } finally {
      setIsSavingSummary(false);
    }
  };

  return (
    <main className="space-y-6 w-full">
      <div className="flex justify-between items-center">
        <h1 className="text-4xl font-bold">{document.title}</h1>

        <DeleteDocumentButton documentId={document._id} />
      </div>
      <div className="flex gap-12">
        <Tabs defaultValue="summary" className="w-full">
          <TabsList className="mb-2">
            <TabsTrigger value="summary">Summary</TabsTrigger>
            <TabsTrigger value="document">Document</TabsTrigger>
            <TabsTrigger value="chat">Chat</TabsTrigger>
          </TabsList>
          <TabsContent value="summary">
            <div className="border p-4 rounded-xl flex-grow h-fit flex flex-col gap-4">
              <div className="text-gray-800 dark:text-gray-200">
                {document.description === "" ? (
                  <Skeleton className="h-24 w-full" />
                ) : (
                  document.description
                )}
              </div>
              {document.description !== "" && (
                <div className="flex justify-end">
                  <Button
                    variant="outline"
                    size="sm"
                    className="flex items-center gap-2 text-cyan-600 dark:text-cyan-400 border-cyan-500/20 hover:bg-cyan-50 dark:hover:bg-cyan-950/30"
                    onClick={handleSaveSummaryToNotes}
                    disabled={isSavingSummary}
                  >
                    <NotebookPen className="w-4 h-4" />
                    {isSavingSummary ? "Saving..." : "Save Summary to Notes"}
                  </Button>
                </div>
              )}
            </div>
          </TabsContent>
          <TabsContent value="document">
            <div className="border p-4 rounded-xl flex-1 h-[500px]">
              {document.documentUrl && (
                <iframe
                  className="w-full text-black h-full"
                  src={document.documentUrl}
                />
              )}
            </div>
          </TabsContent>
          <TabsContent value="chat">
            {" "}
            <ChatPanel documentId={document._id} />
          </TabsContent>
        </Tabs>
      </div>
    </main>
  );
}
