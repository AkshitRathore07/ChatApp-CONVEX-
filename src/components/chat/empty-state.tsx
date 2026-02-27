"use client";

import { MessageSquare, Search, Users } from "lucide-react";

interface EmptyStateProps {
  type: "no-conversations" | "no-messages" | "no-results" | "select-conversation";
  searchQuery?: string;
}

export function EmptyState({ type, searchQuery }: EmptyStateProps) {
  const configs = {
    "no-conversations": {
      icon: <Users className="h-12 w-12 text-muted-foreground/50" />,
      title: "No conversations yet",
      description:
        "Search for users and start a conversation to begin messaging.",
    },
    "no-messages": {
      icon: <MessageSquare className="h-12 w-12 text-muted-foreground/50" />,
      title: "No messages yet",
      description:
        "Send the first message to start the conversation!",
    },
    "no-results": {
      icon: <Search className="h-12 w-12 text-muted-foreground/50" />,
      title: "No results found",
      description: searchQuery
        ? `No users found matching "${searchQuery}". Try a different search.`
        : "No results found. Try a different search term.",
    },
    "select-conversation": {
      icon: <MessageSquare className="h-12 w-12 text-muted-foreground/50" />,
      title: "Select a conversation",
      description:
        "Choose a conversation from the sidebar or search for a user to start chatting.",
    },
  };

  const config = configs[type];

  return (
    <div className="flex h-full flex-col items-center justify-center gap-3 p-8 text-center">
      {config.icon}
      <h3 className="text-lg font-semibold text-muted-foreground">
        {config.title}
      </h3>
      <p className="max-w-sm text-sm text-muted-foreground/70">
        {config.description}
      </p>
    </div>
  );
}
