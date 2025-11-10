"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "../../contexts/AuthContext";
import AuthenticatedUser from "../../components/AuthenticatedUser";
import CreatePostForm from "../../components/CreatePostForm";
import PostsList from "../../components/PostsList";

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

export default function PostsPage() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const router = useRouter();
  const { user: currentUser, token, isLoading } = useAuth();

  useEffect(() => {
    if (!isLoading && (!currentUser || !token)) {
      router.push("/login");
      return;
    }
    if (currentUser && token) {
      fetchData();
    }
  }, [currentUser, token, isLoading]);

  const fetchData = async () => {
    try {
      const [postsRes, usersRes] = await Promise.all([
        fetch("http://localhost:8000/posts", {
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
      const postsData = await postsRes.json();
      const usersData = await usersRes.json();
      setPosts(postsData);
      setUsers(usersData);
    } catch (error) {
      console.error("Error fetching data:", error);
    }
  };

  const getUserName = (userId: number) => {
    const user = users.find((u) => u.id === userId);
    return user
      ? `${user.first_name} ${user.last_name}`
      : "Usuario desconocido";
  };

  if (!currentUser || isLoading) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Header */}
      <header className="bg-white dark:bg-gray-800 shadow-md">
        <div className="max-w-4xl mx-auto px-4 py-4 flex justify-between items-center">
          <h1 className="text-2xl font-bold text-gray-800 dark:text-white">
            Feed de Posts
          </h1>
          <AuthenticatedUser />
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 py-8">
        <CreatePostForm
          currentUserId={currentUser.id}
          onPostCreated={fetchData}
        />
        <PostsList posts={posts} getUserName={getUserName} />
      </main>
    </div>
  );
}
