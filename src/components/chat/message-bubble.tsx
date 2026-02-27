"use client";

import { formatMessageTime } from "@/lib/format-time";
import { Id } from "@convex/_generated/dataModel";
import { Trash2 } from "lucide-react";
import { useMutation } from "convex/react";
import { api } from "@convex/_generated/api";
import { useState } from "react";

interface MessageBubbleProps {
  message: {
    _id: Id<"messages">;
    content: string;
    senderId: Id<"users">;
    createdAt: number;
    isDeleted: boolean;
  };
  isOwn: boolean;
  currentUserId: Id<"users">;
}

export function MessageBubble({
  message,
  isOwn,
  currentUserId,
}: MessageBubbleProps) {
  const deleteMessage = useMutation(api.messages.deleteMessage);
  const [isDeleting, setIsDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleDelete = async () => {
    try {
      setIsDeleting(true);
      setError(null);
      await deleteMessage({
        messageId: message._id,
        userId: currentUserId,
      });
    } catch {
      setError("Failed to delete message");
    } finally {
      setIsDeleting(false);
    }
  };

  if (message.isDeleted) {
    return (
      <div
        className={`flex ${isOwn ? "justify-end" : "justify-start"} mb-2 px-4`}
      >
        <div className="max-w-[70%] rounded-2xl px-4 py-2 bg-muted">
          <p className="text-sm italic text-muted-foreground">
            This message was deleted
          </p>
          <p className="mt-1 text-[10px] text-muted-foreground/60">
            {formatMessageTime(message.createdAt)}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div
      className={`group flex ${isOwn ? "justify-end" : "justify-start"} mb-2 px-4`}
    >
      <div
        className={`relative max-w-[70%] rounded-2xl px-4 py-2 ${
          isOwn
            ? "bg-primary text-primary-foreground"
            : "bg-muted text-foreground"
        }`}
      >
        <p className="text-sm whitespace-pre-wrap overflow-wrap-break-word">
          {message.content}
        </p>
        <div className="mt-1 flex items-center gap-1">
          <p
            className={`text-[10px] ${
              isOwn
                ? "text-primary-foreground/60"
                : "text-muted-foreground/60"
            }`}
          >
            {formatMessageTime(message.createdAt)}
          </p>
        </div>
        {isOwn && !message.isDeleted && (
          <button
            onClick={handleDelete}
            disabled={isDeleting}
            className="absolute -left-8 top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 transition-opacity p-1 rounded hover:bg-destructive/10 text-muted-foreground hover:text-destructive disabled:opacity-50"
            title="Delete message"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        )}
        {error && (
          <p className="text-[10px] text-red-500 mt-1">{error}</p>
        )}
      </div>
    </div>
  );
}
