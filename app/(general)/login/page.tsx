"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "../../contexts/AuthContext";
import LoginForm from "../../components/LoginForm";

export default function LoginPage() {
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [token, setToken] = useState<string | null>(null);
  const [users, setUsers] = useState<any[]>([]);
  const router = useRouter();
  const { login } = useAuth();

  useEffect(() => {
    const fetchSystemToken = async () => {
      try {
        const response = await fetch("http://localhost:8000/login", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            username: "user_test",
            password: "user_pass",
          }),
        });

        if (response.ok) {
          const data = await response.json();
          setToken(data.token);

          const usersResponse = await fetch("http://localhost:8000/users", {
            headers: {
              Authorization: `Bearer ${data.token}`,
            },
          });

          if (usersResponse.ok) {
            const usersData = await usersResponse.json();
            setUsers(usersData);
          }
        }
      } catch (err) {
        console.error("Error al obtener token del sistema:", err);
        setError("Error al conectar con el servidor");
      }
    };

    fetchSystemToken();
  }, []);

  const handleLogin = async (username: string, password: string) => {
    setError("");
    setLoading(true);

    try {
      if (!token) {
        setError("Error de autenticación del sistema");
        setLoading(false);
        return;
      }

      const user = users.find(
        (u) => u.username === username && u.password === password
      );

      if (!user) {
        setError("Usuario o contraseña incorrectos");
        setLoading(false);
        return;
      }

      if (!user.is_active) {
        setError("Usuario inactivo. Contacte al administrador.");
        setLoading(false);
        return;
      }

      login(user, token);
      router.push("/posts");
    } catch (err) {
      setError("Error al procesar el inicio de sesión");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800">
      <LoginForm onSubmit={handleLogin} error={error} loading={loading} />
    </div>
  );
}
