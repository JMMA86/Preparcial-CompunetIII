"use client";

import { useAuth } from "../contexts/AuthContext";

export default function AuthenticatedUser() {
  const { user, logout } = useAuth();

  if (!user) return null;

  const getInitials = () => {
    const firstInitial = user.first_name.charAt(0).toUpperCase();
    const lastInitial = user.last_name.charAt(0).toUpperCase();
    return `${firstInitial}${lastInitial}`;
  };

  const getFullName = () => {
    return `${user.first_name} ${user.last_name}`;
  };

  return (
    <div className="flex gap-4 items-center">
      <div className="flex items-center gap-3">
        <div className="w-12 h-12 bg-blue-600 rounded-full flex items-center justify-center text-white font-bold text-lg">
          {getInitials()}
        </div>
        <div className="flex flex-col">
          <span className="text-gray-800 dark:text-white font-semibold">
            {getFullName()}
          </span>
          <span className="text-gray-500 dark:text-gray-400 text-sm">
            @{user.username}
          </span>
        </div>
      </div>

      <button
        onClick={logout}
        className="bg-red-500 text-white px-4 py-2 rounded-lg hover:bg-red-600 transition-colors"
      >
        Cerrar Sesión
      </button>
    </div>
  );
}
