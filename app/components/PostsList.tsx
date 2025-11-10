"use client";

import Link from "next/link";

interface Comment {
  id: number;
  content: string;
  user_id: number;
  created_at: string;
}

interface Post {
  id: number;
  content: string;
  created_at: string;
  user_id: number;
  comments: Comment[];
}

interface PostsListProps {
  posts: Post[];
  getUserName: (userId: number) => string;
}

export default function PostsList({ posts, getUserName }: PostsListProps) {
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("es-ES", {
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <div className="space-y-6">
      {posts.map((post) => (
        <Link
          key={post.id}
          href={`/posts/${post.id}`}
          className="block bg-white dark:bg-gray-800 rounded-lg shadow-lg overflow-hidden hover:shadow-xl transition-shadow cursor-pointer"
        >
          <div className="p-6">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-semibold text-lg text-gray-800 dark:text-white">
                {getUserName(post.user_id)}
              </h3>
              <span className="text-sm text-gray-500 dark:text-gray-400">
                {formatDate(post.created_at)}
              </span>
            </div>
            <p className="text-gray-700 dark:text-gray-300 mb-4">
              {post.content}
            </p>
            <div className="flex items-center text-sm text-gray-500 dark:text-gray-400">
              <svg
                className="w-5 h-5 mr-2"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"
                />
              </svg>
              {post.comments.length}{" "}
              {post.comments.length === 1 ? "comentario" : "comentarios"}
            </div>
          </div>
        </Link>
      ))}
    </div>
  );
}
