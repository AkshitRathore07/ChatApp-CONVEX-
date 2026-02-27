"use client";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { OnlineIndicator } from "./online-indicator";
import { formatConversationTime } from "@/lib/format-time";
import { Id } from "@convex/_generated/dataModel";
import { Skeleton } from "@/components/ui/skeleton";

interface ConversationItemProps {
  conversation: {
    _id: Id<"conversations">;
    lastMessageTime: number;
    otherUser: {
      _id: Id<"users">;
      name: string;
      imageUrl: string;
      isOnline: boolean;
    } | null;
    lastMessage: {
      content: string;
      senderId: Id<"users">;
      isDeleted: boolean;
    } | null;
    unreadCount: number;
  };
  isActive: boolean;
  currentUserId: Id<"users">;
  onClick: () => void;
}

export function ConversationItem({
  conversation,
  isActive,
  currentUserId,
  onClick,
}: ConversationItemProps) {
  const { otherUser, lastMessage, unreadCount } = conversation;

  if (!otherUser) return null;

  const getPreviewText = () => {
    if (!lastMessage) return "No messages yet";
    if (lastMessage.isDeleted) return "This message was deleted";
    const prefix =
      lastMessage.senderId === currentUserId ? "You: " : "";
    const text = lastMessage.content;
    return `${prefix}${text.length > 40 ? text.slice(0, 40) + "..." : text}`;
  };

  return (
    <button
      onClick={onClick}
      className={`flex w-full items-center gap-3 rounded-lg px-3 py-3 text-left transition-colors hover:bg-accent ${
        isActive ? "bg-accent" : ""
      }`}
    >
      <div className="relative shrink-0">
        <Avatar className="h-11 w-11">
          <AvatarImage src={otherUser.imageUrl} alt={otherUser.name} />
          <AvatarFallback>
            {otherUser.name.charAt(0).toUpperCase()}
          </AvatarFallback>
        </Avatar>
        <span className="absolute -bottom-0.5 -right-0.5">
          <OnlineIndicator isOnline={otherUser.isOnline} size="sm" />
        </span>
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center justify-between gap-2">
          <span className="font-medium text-sm truncate">
            {otherUser.name}
          </span>
          <span className="text-[11px] text-muted-foreground shrink-0">
            {formatConversationTime(conversation.lastMessageTime)}
          </span>
        </div>
        <div className="flex items-center justify-between gap-2 mt-0.5">
          <span
            className={`text-xs truncate ${
              unreadCount > 0
                ? "font-medium text-foreground"
                : "text-muted-foreground"
            }`}
          >
            {getPreviewText()}
          </span>
          {unreadCount > 0 && (
            <Badge
              variant="default"
              className="h-5 min-w-5 shrink-0 rounded-full px-1.5 text-[10px] font-bold"
            >
              {unreadCount > 99 ? "99+" : unreadCount}
            </Badge>
          )}
        </div>
      </div>
    </button>
  );
}

export function ConversationItemSkeleton() {
  return (
    <div className="flex items-center gap-3 px-3 py-3">
      <Skeleton className="h-11 w-11 rounded-full shrink-0" />
      <div className="flex-1 space-y-2">
        <div className="flex items-center justify-between">
          <Skeleton className="h-4 w-24" />
          <Skeleton className="h-3 w-12" />
        </div>
        <Skeleton className="h-3 w-36" />
      </div>
    </div>
  );
}
