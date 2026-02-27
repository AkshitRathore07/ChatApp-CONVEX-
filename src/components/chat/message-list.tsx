"use client";

import { useQuery } from "convex/react";
import { api } from "@convex/_generated/api";
import { Id } from "@convex/_generated/dataModel";
import { MessageBubble } from "./message-bubble";
import { EmptyState } from "./empty-state";
import { TypingIndicator } from "./typing-indicator";
import { useAutoScroll } from "@/hooks/use-auto-scroll";
import { Skeleton } from "@/components/ui/skeleton";
import { ArrowDown } from "lucide-react";
import { Button } from "@/components/ui/button";

interface MessageListProps {
  conversationId: Id<"conversations">;
  currentUserId: Id<"users">;
  otherUserName: string;
}

export function MessageList({
  conversationId,
  currentUserId,
  otherUserName,
}: MessageListProps) {
  const messages = useQuery(api.messages.list, { conversationId });
  const typingStatus = useQuery(api.messages.getTypingStatus, {
    conversationId,
    currentUserId,
  });

  const {
    scrollRef,
    showNewMessageButton,
    scrollToBottom,
    handleScroll,
  } = useAutoScroll([messages?.length, typingStatus]);

  if (messages === undefined) {
    return (
      <div className="flex-1 space-y-4 p-4">
        {Array.from({ length: 6 }).map((_, i) => (
          <div
            key={i}
            className={`flex ${i % 2 === 0 ? "justify-start" : "justify-end"}`}
          >
            <Skeleton
              className={`h-12 rounded-2xl ${
                i % 3 === 0 ? "w-[60%]" : "w-[40%]"
              }`}
            />
          </div>
        ))}
      </div>
    );
  }

  if (messages.length === 0) {
    return (
      <div className="flex-1">
        <EmptyState type="no-messages" />
      </div>
    );
  }

  return (
    <div className="relative flex-1">
      <div
        ref={scrollRef}
        onScroll={handleScroll}
        className="absolute inset-0 overflow-y-auto py-4"
      >
        {messages.map((message: any) => (
          <MessageBubble
            key={message._id}
            message={message}
            isOwn={message.senderId === currentUserId}
            currentUserId={currentUserId}
          />
        ))}
        {typingStatus && (
          <TypingIndicator userName={otherUserName} />
        )}
      </div>
      {showNewMessageButton && (
        <Button
          onClick={() => scrollToBottom()}
          size="sm"
          variant="secondary"
          className="absolute bottom-4 left-1/2 -translate-x-1/2 gap-1 rounded-full shadow-lg"
        >
          <ArrowDown className="h-3.5 w-3.5" />
          New messages
        </Button>
      )}
    </div>
  );
}
