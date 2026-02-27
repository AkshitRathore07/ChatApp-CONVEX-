"use client";

import { useState } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "@convex/_generated/api";
import { Id } from "@convex/_generated/dataModel";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { OnlineIndicator } from "./online-indicator";
import { EmptyState } from "./empty-state";
import { Search, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

interface UserSearchProps {
  currentClerkId: string;
  currentUserId: Id<"users">;
  onConversationCreated: (conversationId: Id<"conversations">) => void;
}

export function UserSearch({
  currentClerkId,
  currentUserId,
  onConversationCreated,
}: UserSearchProps) {
  const [searchQuery, setSearchQuery] = useState("");

  const allUsers = useQuery(api.users.listAll, {
    currentClerkId,
  });

  const getOrCreate = useMutation(api.conversations.getOrCreate);

  const filteredUsers = allUsers?.filter((user: any) =>
    user.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleUserClick = async (userId: Id<"users">) => {
    const conversationId = await getOrCreate({
      participantOneId: currentUserId,
      participantTwoId: userId,
    });
    setSearchQuery("");
    onConversationCreated(conversationId);
  };

  return (
    <div className="flex flex-col">
      <div className="relative px-3 py-2">
        <Search className="absolute left-5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search users..."
          className="pl-8 pr-8 h-9 rounded-lg bg-muted/50 border-0 focus-visible:ring-1"
        />
        {searchQuery && (
          <Button
            variant="ghost"
            size="icon"
            className="absolute right-4 top-1/2 -translate-y-1/2 h-6 w-6"
            onClick={() => setSearchQuery("")}
          >
            <X className="h-3.5 w-3.5" />
          </Button>
        )}
      </div>

      {searchQuery && (
        <div className="border-t">
          <div className="px-3 py-2">
            <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
              Users
            </p>
          </div>
          {filteredUsers === undefined ? (
            <div className="space-y-1 px-3 pb-2">
              {Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="flex items-center gap-3 px-2 py-2">
                  <Skeleton className="h-9 w-9 rounded-full" />
                  <Skeleton className="h-4 w-24" />
                </div>
              ))}
            </div>
          ) : filteredUsers.length === 0 ? (
            <div className="py-4">
              <EmptyState type="no-results" searchQuery={searchQuery} />
            </div>
          ) : (
            <div className="space-y-0.5 px-3 pb-2 max-h-60 overflow-y-auto">
              {filteredUsers.map((user: any) => (
                <button
                  key={user._id}
                  onClick={() => handleUserClick(user._id)}
                  className="flex w-full items-center gap-3 rounded-lg px-2 py-2 text-left transition-colors hover:bg-accent"
                >
                  <div className="relative">
                    <Avatar className="h-9 w-9">
                      <AvatarImage src={user.imageUrl} alt={user.name} />
                      <AvatarFallback>
                        {user.name.charAt(0).toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                    <span className="absolute -bottom-0.5 -right-0.5">
                      <OnlineIndicator isOnline={user.isOnline} size="sm" />
                    </span>
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-medium truncate">
                      {user.name}
                    </p>
                    <p className="text-xs text-muted-foreground truncate">
                      {user.email}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
