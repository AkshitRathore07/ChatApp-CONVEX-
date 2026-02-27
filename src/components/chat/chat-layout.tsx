"use client";

import { useState, useEffect, useCallback } from "react";
import { useUser } from "@clerk/nextjs";
import { useMutation, useQuery } from "convex/react";
import { api } from "@convex/_generated/api";
import { Id } from "@convex/_generated/dataModel";
import { Sidebar } from "./sidebar";
import { ChatArea } from "./chat-area";
import { Skeleton } from "@/components/ui/skeleton";

export function ChatLayout() {
  const { user, isLoaded } = useUser();
  const [activeConversationId, setActiveConversationId] =
    useState<Id<"conversations"> | null>(null);
  const [showChat, setShowChat] = useState(false);

  const storeUser = useMutation(api.users.store);
  const setOnlineStatus = useMutation(api.users.setOnlineStatus);

  const currentUser = useQuery(
    api.users.getByClerkId,
    user?.id ? { clerkId: user.id } : "skip"
  );

  // Store user on login
  useEffect(() => {
    if (user) {
      storeUser({
        clerkId: user.id,
        name: user.fullName ?? user.firstName ?? "User",
        email: user.primaryEmailAddress?.emailAddress ?? "",
        imageUrl: user.imageUrl ?? "",
      });
    }
  }, [user, storeUser]);

  // Online/Offline status
  useEffect(() => {
    if (!user) return;

    const setOnline = () => {
      setOnlineStatus({ clerkId: user.id, isOnline: true });
    };

    const setOffline = () => {
      setOnlineStatus({ clerkId: user.id, isOnline: false });
    };

    setOnline();

    window.addEventListener("beforeunload", setOffline);
    window.addEventListener("focus", setOnline);
    window.addEventListener("blur", setOffline);

    // Heartbeat to keep online status
    const interval = setInterval(setOnline, 30000);

    return () => {
      setOffline();
      window.removeEventListener("beforeunload", setOffline);
      window.removeEventListener("focus", setOnline);
      window.removeEventListener("blur", setOffline);
      clearInterval(interval);
    };
  }, [user, setOnlineStatus]);

  const handleSelectConversation = useCallback(
    (conversationId: Id<"conversations">) => {
      setActiveConversationId(conversationId);
      setShowChat(true);
    },
    []
  );

  const handleBack = useCallback(() => {
    setShowChat(false);
  }, []);

  if (!isLoaded || (user && !currentUser)) {
    return (
      <div className="flex h-screen">
        <div className="w-80 border-r p-4 space-y-4">
          <div className="flex items-center gap-3">
            <Skeleton className="h-10 w-10 rounded-full" />
            <div className="space-y-1.5">
              <Skeleton className="h-4 w-24" />
              <Skeleton className="h-3 w-16" />
            </div>
          </div>
          <Skeleton className="h-9 w-full rounded-lg" />
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="flex items-center gap-3">
              <Skeleton className="h-11 w-11 rounded-full" />
              <div className="flex-1 space-y-1.5">
                <Skeleton className="h-4 w-28" />
                <Skeleton className="h-3 w-40" />
              </div>
            </div>
          ))}
        </div>
        <div className="flex-1 flex items-center justify-center">
          <Skeleton className="h-6 w-48" />
        </div>
      </div>
    );
  }

  if (!user || !currentUser) return null;

  return (
    <div className="flex h-screen overflow-hidden bg-background">
      {/* Sidebar - hidden on mobile when chat is open */}
      <div
        className={`${
          showChat ? "hidden" : "flex"
        } md:flex w-full md:w-80 lg:w-96 shrink-0 flex-col`}
      >
        <Sidebar
          currentUserId={currentUser._id}
          currentClerkId={user.id}
          currentUserName={user.fullName ?? user.firstName ?? "User"}
          activeConversationId={activeConversationId}
          onSelectConversation={handleSelectConversation}
        />
      </div>

      {/* Chat Area - full screen on mobile, side panel on desktop */}
      <div
        className={`${
          showChat ? "flex" : "hidden"
        } md:flex flex-1 flex-col min-w-0`}
      >
        <ChatArea
          conversationId={activeConversationId}
          currentUserId={currentUser._id}
          onBack={handleBack}
        />
      </div>
    </div>
  );
}
