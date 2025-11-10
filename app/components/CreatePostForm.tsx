"use client";

import { useState } from "react";

interface CreatePostFormProps {
  currentUserId: number;
  onPostCreated: () => void;
}

export default function CreatePostForm({
  currentUserId,
  onPostCreated,
}: CreatePostFormProps) {
  const [newPostContent, setNewPostContent] = useState("");
  const [showForm, setShowForm] = useState(false);

  const handleCreatePost = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPostContent.trim()) return;

    const newPost = {
      content: newPostContent,
      created_at: new Date().toISOString(),
      user_id: currentUserId,
      comments: [],
    };

    try {
      const token = localStorage.getItem("token");
      const response = await fetch("http://localhost:8000/posts", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(newPost),
      });

      if (response.ok) {
        setNewPostContent("");
        setShowForm(false);
        onPostCreated();
      }
    } catch (error) {
      console.error("Error creating post:", error);
    }
  };

  return (
    <div>
      {/* Toggle Button */}
      <div className="mb-6">
        <button
          onClick={() => setShowForm(!showForm)}
          className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors shadow-lg font-semibold"
        >
          {showForm ? "Cancelar" : "+ Nuevo Post"}
        </button>
      </div>

      {/* Form */}
      {showForm && (
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6 mb-6">
          <form onSubmit={handleCreatePost}>
            <textarea
              value={newPostContent}
              onChange={(e) => setNewPostContent(e.target.value)}
              className="w-full p-4 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white resize-none"
              rows={4}
              placeholder="¿Qué estás pensando?"
              required
            />
            <div className="mt-4 flex justify-end">
              <button
                type="submit"
                className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition-colors"
              >
                Publicar
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
