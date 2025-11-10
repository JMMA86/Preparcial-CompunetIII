"use client";

import { useEffect, useState } from "react";
import { useRouter, useParams } from "next/navigation";
import Link from "next/link";
import { useAuth } from "../../../contexts/AuthContext";
import AuthenticatedUser from "../../../components/AuthenticatedUser";
import CreateCommentForm from "../../../components/CreateCommentForm";
import CommentsList from "../../../components/CommentsList";

interface User {
  id: number;
  username: string;
  first_name: string;
  last_name: string;
}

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

export default function PostDetailPage() {
  const [post, setPost] = useState<Post | null>(null);
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const params = useParams();
  const postId = params.id as string;
  const { user: currentUser, token, isLoading } = useAuth();

  useEffect(() => {
    if (!isLoading && (!currentUser || !token)) {
      router.push("/login");
      return;
    }
    if (currentUser && token) {
      fetchData();
    }
  }, [postId, currentUser, token, isLoading]);

  const fetchData = async () => {
    try {
      const [postRes, usersRes] = await Promise.all([
        fetch(`http://localhost:8000/posts/${postId}`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }),
        fetch("http://localhost:8000/users", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }),
      ]);

      if (!postRes.ok) {
        router.push("/posts");
        return;
      }

      const postData = await postRes.json();
      const usersData = await usersRes.json();
      setPost(postData);
      setUsers(usersData);
    } catch (error) {
      console.error("Error fetching data:", error);
      router.push("/posts");
    } finally {
      setLoading(false);
    }
  };

  const getUserName = (userId: number) => {
    const user = users.find((u) => u.id === userId);
    return user
      ? `${user.first_name} ${user.last_name}`
      : "Usuario desconocido";
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("es-ES", {
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  if (loading || isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <div className="text-gray-600 dark:text-gray-400">Cargando...</div>
      </div>
    );
  }

  if (!post || !currentUser) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Header */}
      <header className="bg-white dark:bg-gray-800 shadow-md">
        <div className="max-w-4xl mx-auto px-4 py-4 flex justify-between items-center">
          <div className="flex items-center gap-4">
            <Link
              href="/posts"
              className="flex items-center gap-2 text-blue-600 hover:text-blue-800 dark:text-blue-400 font-medium"
            >
              <svg
                className="w-5 h-5"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M10 19l-7-7m0 0l7-7m-7 7h18"
                />
              </svg>
              Volver al Feed
            </Link>
          </div>
          <AuthenticatedUser />
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 py-8">
        {/* Post Detail */}
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg overflow-hidden mb-6">
          {/* Post Content */}
          <div className="p-6 border-b border-gray-200 dark:border-gray-700">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-blue-600 rounded-full flex items-center justify-center text-white font-bold text-lg">
                  {getUserName(post.user_id).charAt(0)}
                </div>
                <div>
                  <h3 className="font-semibold text-lg text-gray-800 dark:text-white">
                    {getUserName(post.user_id)}
                  </h3>
                  <span className="text-sm text-gray-500 dark:text-gray-400">
                    {formatDate(post.created_at)}
                  </span>
                </div>
              </div>
            </div>
            <p className="text-gray-700 dark:text-gray-300 text-lg leading-relaxed">
              {post.content}
            </p>
          </div>

          {/* Comments Section */}
          <div className="p-6">
            <h4 className="font-semibold text-xl text-gray-800 dark:text-white mb-6">
              Comentarios ({post.comments.length})
            </h4>

            <CreateCommentForm
              postId={postId}
              currentUserId={currentUser.id}
              existingComments={post.comments}
              onCommentAdded={fetchData}
            />

            <CommentsList comments={post.comments} getUserName={getUserName} />
          </div>
        </div>
      </main>
    </div>
  );
}
