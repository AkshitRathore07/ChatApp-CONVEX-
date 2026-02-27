"use client";

import { useQuery, useMutation } from "convex/react";
import { api } from "@convex/_generated/api";
import { Id } from "@convex/_generated/dataModel";
import { MessageList } from "./message-list";
import { MessageInput } from "./message-input";
import { EmptyState } from "./empty-state";
import { OnlineIndicator } from "./online-indicator";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useEffect } from "react";
import { Skeleton } from "@/components/ui/skeleton";

interface ChatAreaProps {
  conversationId: Id<"conversations"> | null;
  currentUserId: Id<"users">;
  onBack?: () => void;
}

export function ChatArea({
  conversationId,
  currentUserId,
  onBack,
}: ChatAreaProps) {
  const conversation = useQuery(
    api.conversations.get,
    conversationId ? { conversationId } : "skip"
  );

  const otherUserId = conversation
    ? conversation.participantOne === currentUserId
      ? conversation.participantTwo
      : conversation.participantOne
    : undefined;

  const otherUser = useQuery(
    api.users.getById,
    otherUserId ? { userId: otherUserId } : "skip"
  );

  const markAsRead = useMutation(api.messages.markAsRead);

  // Mark conversation as read when opened
  useEffect(() => {
    if (conversationId && currentUserId) {
      markAsRead({ conversationId, userId: currentUserId });
    }
  }, [conversationId, currentUserId, markAsRead]);

  if (!conversationId) {
    return (
      <div className="hidden md:flex flex-1 items-center justify-center bg-muted/20">
        <EmptyState type="select-conversation" />
      </div>
    );
  }

  if (conversation === undefined || otherUser === undefined) {
    return (
      <div className="flex flex-1 flex-col">
        <div className="flex items-center gap-3 border-b px-4 py-3">
          <Skeleton className="h-10 w-10 rounded-full" />
          <div className="space-y-1.5">
            <Skeleton className="h-4 w-32" />
            <Skeleton className="h-3 w-20" />
          </div>
        </div>
        <div className="flex-1 space-y-4 p-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div
              key={i}
              className={`flex ${i % 2 === 0 ? "justify-start" : "justify-end"}`}
            >
              <Skeleton className="h-12 w-[50%] rounded-2xl" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-1 flex-col h-full">
      {/* Chat Header */}
      <div className="flex items-center gap-3 border-b px-4 py-3 bg-background shrink-0">
        {onBack && (
          <Button
            variant="ghost"
            size="icon"
            className="md:hidden h-8 w-8"
            onClick={onBack}
          >
            <ArrowLeft className="h-4 w-4" />
          </Button>
        )}
        <div className="relative">
          <Avatar className="h-10 w-10">
            <AvatarImage src={otherUser?.imageUrl} alt={otherUser?.name} />
            <AvatarFallback>
              {otherUser?.name?.charAt(0)?.toUpperCase() ?? "?"}
            </AvatarFallback>
          </Avatar>
          {otherUser && (
            <span className="absolute -bottom-0.5 -right-0.5">
              <OnlineIndicator isOnline={otherUser.isOnline} size="sm" />
            </span>
          )}
        </div>
        <div className="flex-1 min-w-0">
          <h2 className="font-semibold text-sm truncate">
            {otherUser?.name ?? "Unknown"}
          </h2>
          <p className="text-xs text-muted-foreground">
            {otherUser?.isOnline ? "Online" : "Offline"}
          </p>
        </div>
      </div>

      {/* Messages */}
      <MessageList
        conversationId={conversationId}
        currentUserId={currentUserId}
        otherUserName={otherUser?.name ?? "User"}
      />

      {/* Input */}
      <MessageInput
        conversationId={conversationId}
        senderId={currentUserId}
      />
    </div>
  );
}
