import { v } from "convex/values";
import { mutation, query } from "./_generated/server";

// Get or create a conversation between two users
export const getOrCreate = mutation({
  args: {
    participantOneId: v.id("users"),
    participantTwoId: v.id("users"),
  },
  handler: async (ctx, args) => {
    // Check both orderings
    const existing1 = await ctx.db
      .query("conversations")
      .withIndex("by_participantOne", (q) =>
        q.eq("participantOne", args.participantOneId)
      )
      .collect();

    const found1 = existing1.find(
      (c) => c.participantTwo === args.participantTwoId
    );
    if (found1) return found1._id;

    const existing2 = await ctx.db
      .query("conversations")
      .withIndex("by_participantOne", (q) =>
        q.eq("participantOne", args.participantTwoId)
      )
      .collect();

    const found2 = existing2.find(
      (c) => c.participantTwo === args.participantOneId
    );
    if (found2) return found2._id;

    // Create new conversation
    return await ctx.db.insert("conversations", {
      participantOne: args.participantOneId,
      participantTwo: args.participantTwoId,
      lastMessageTime: Date.now(),
    });
  },
});

// List all conversations for a user with last message preview
export const listForUser = query({
  args: { userId: v.id("users") },
  handler: async (ctx, args) => {
    const asOne = await ctx.db
      .query("conversations")
      .withIndex("by_participantOne", (q) =>
        q.eq("participantOne", args.userId)
      )
      .collect();

    const asTwo = await ctx.db
      .query("conversations")
      .withIndex("by_participantTwo", (q) =>
        q.eq("participantTwo", args.userId)
      )
      .collect();

    const all = [...asOne, ...asTwo];
    // Remove duplicates (shouldn't happen but just in case)
    const unique = Array.from(
      new Map(all.map((c) => [c._id, c])).values()
    );

    // Sort by lastMessageTime descending
    unique.sort((a, b) => b.lastMessageTime - a.lastMessageTime);

    // Enrich with other participant info and last message
    const enriched = await Promise.all(
      unique.map(async (conv) => {
        const otherUserId =
          conv.participantOne === args.userId
            ? conv.participantTwo
            : conv.participantOne;
        const otherUser = await ctx.db.get(otherUserId);

        // Get last message
        const messages = await ctx.db
          .query("messages")
          .withIndex("by_conversationId", (q) =>
            q.eq("conversationId", conv._id)
          )
          .order("desc")
          .take(1);

        const lastMessage = messages[0] || null;

        // Get unread count
        const readStatus = await ctx.db
          .query("readStatus")
          .withIndex("by_conversation_user", (q: any) =>
            q.eq("conversationId", conv._id).eq("userId", args.userId)
          )
          .unique();

        const lastReadTime = readStatus?.lastReadTime ?? 0;

        const unreadMessages = await ctx.db
          .query("messages")
          .withIndex("by_conversationId", (q) =>
            q.eq("conversationId", conv._id)
          )
          .collect();

        const unreadCount = unreadMessages.filter(
          (m) =>
            m.senderId !== args.userId && m.createdAt > lastReadTime
        ).length;

        return {
          ...conv,
          otherUser,
          lastMessage,
          unreadCount,
        };
      })
    );

    return enriched;
  },
});

// Get a single conversation
export const get = query({
  args: { conversationId: v.id("conversations") },
  handler: async (ctx, args) => {
    return await ctx.db.get(args.conversationId);
  },
});
