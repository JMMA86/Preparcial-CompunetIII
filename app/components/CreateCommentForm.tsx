"use client";

import { useState } from "react";

interface CreateCommentFormProps {
  postId: string;
  currentUserId: number;
  existingComments: any[];
  onCommentAdded: () => void;
}

export default function CreateCommentForm({
  postId,
  currentUserId,
  existingComments,
  onCommentAdded,
}: CreateCommentFormProps) {
  const [newCommentContent, setNewCommentContent] = useState("");

  const handleAddComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCommentContent.trim()) return;

    const newComment = {
      id: Math.max(0, ...existingComments.map((c) => c.id)) + 1,
      content: newCommentContent,
      user_id: currentUserId,
      created_at: new Date().toISOString(),
    };

    try {
      const token = localStorage.getItem("token");

      const postResponse = await fetch(
        `http://localhost:8000/posts/${postId}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (!postResponse.ok) return;

      const currentPost = await postResponse.json();
      const updatedPost = {
        ...currentPost,
        comments: [...currentPost.comments, newComment],
      };

      const response = await fetch(`http://localhost:8000/posts/${postId}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(updatedPost),
      });

      if (response.ok) {
        setNewCommentContent("");
        onCommentAdded();
      }
    } catch (error) {
      console.error("Error adding comment:", error);
    }
  };

  return (
    <form onSubmit={handleAddComment} className="mb-6">
      <div className="flex gap-2">
        <input
          type="text"
          value={newCommentContent}
          onChange={(e) => setNewCommentContent(e.target.value)}
          className="flex-1 px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
          placeholder="Escribe un comentario..."
          required
        />
        <button
          type="submit"
          className="bg-blue-600 text-white px-8 py-3 rounded-lg hover:bg-blue-700 transition-colors font-semibold"
        >
          Comentar
        </button>
      </div>
    </form>
  );
}
