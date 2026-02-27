"use client";

import { useQuery } from "convex/react";
import { api } from "@convex/_generated/api";
import { Id } from "@convex/_generated/dataModel";
import { ConversationItem, ConversationItemSkeleton } from "./conversation-item";
import { UserSearch } from "./user-search";
import { EmptyState } from "./empty-state";
import { UserButton } from "@clerk/nextjs";
import { Separator } from "@/components/ui/separator";
import { MessageSquarePlus } from "lucide-react";

interface SidebarProps {
  currentUserId: Id<"users">;
  currentClerkId: string;
  currentUserName: string;
  activeConversationId: Id<"conversations"> | null;
  onSelectConversation: (conversationId: Id<"conversations">) => void;
}

export function Sidebar({
  currentUserId,
  currentClerkId,
  currentUserName,
  activeConversationId,
  onSelectConversation,
}: SidebarProps) {
  const conversations = useQuery(api.conversations.listForUser, {
    userId: currentUserId,
  });

  return (
    <div className="flex h-full flex-col border-r bg-background">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b shrink-0">
        <div className="flex items-center gap-3">
          <UserButton afterSignOutUrl="/sign-in" />
          <div className="min-w-0">
            <h1 className="font-semibold text-sm truncate">{currentUserName}</h1>
            <p className="text-xs text-muted-foreground">Messages</p>
          </div>
        </div>
        <div className="flex items-center">
          <MessageSquarePlus className="h-5 w-5 text-muted-foreground" />
        </div>
      </div>

      {/* Search */}
      <UserSearch
        currentClerkId={currentClerkId}
        currentUserId={currentUserId}
        onConversationCreated={onSelectConversation}
      />

      <Separator />

      {/* Conversations List */}
      <div className="flex-1 overflow-y-auto px-2 py-2">
        {conversations === undefined ? (
          <div className="space-y-1">
            {Array.from({ length: 5 }).map((_, i) => (
              <ConversationItemSkeleton key={i} />
            ))}
          </div>
        ) : conversations.length === 0 ? (
          <EmptyState type="no-conversations" />
        ) : (
          <div className="space-y-0.5">
            {conversations.map((conv: any) => (
              <ConversationItem
                key={conv._id}
                conversation={conv as any}
                isActive={activeConversationId === conv._id}
                currentUserId={currentUserId}
                onClick={() => onSelectConversation(conv._id)}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
