import type { Comment } from "../data";

// Compact form for writing comments by hand:
// [username, text, postedAgo, likes, replies?]
export type CommentRow = [string, string, string, number, CommentRow[]?];

export function buildComments(prefix: string, rows: CommentRow[]): Comment[] {
  return rows.map(([username, text, postedAgo, likes, replies = []], i) => {
    const id = `${prefix}-c${i + 1}`;
    return {
      id,
      username,
      text,
      postedAgo,
      likes,
      replies: buildComments(id, replies),
    };
  });
}

// Replies count toward a post's total, like on Instagram.
export function countComments(comments: Comment[]): number {
  return comments.reduce((n, c) => n + 1 + countComments(c.replies), 0);
}
