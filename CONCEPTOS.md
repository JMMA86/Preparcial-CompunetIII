# 📚 Guía de Conceptos - Next.js y React

Esta guía explica todos los conceptos fundamentales utilizados en este proyecto, perfecta para prepararte para tu preparcial.

---

## 📑 Tabla de Contenidos

1. [Conceptos Fundamentales de React](#conceptos-fundamentales-de-react)
2. [Next.js App Router](#nextjs-app-router)
3. [Manejo de Estado y Context](#manejo-de-estado-y-context)
4. [Componentes y Props](#componentes-y-props)
5. [Rutas y Navegación](#rutas-y-navegación)
6. [Llamados a API](#llamados-a-api)
7. [Autenticación y Protección de Rutas](#autenticación-y-protección-de-rutas)
8. [Testing E2E y Data-TestIds](#testing-e2e-y-data-testids)
9. [Buenas Prácticas](#buenas-prácticas)

---

## 🎯 Conceptos Fundamentales de React

### ¿Qué es un Componente?

Un **componente** es una función que retorna JSX (código que parece HTML pero es JavaScript). Es la unidad básica de construcción en React.

```typescript
// Componente simple
export default function MiComponente() {
  return <div>Hola Mundo</div>;
}
```

### Hooks Principales

#### 1. `useState` - Estado Local

Permite agregar estado a un componente funcional.

```typescript
const [valor, setValor] = useState(valorInicial);

// Ejemplo práctico:
const [posts, setPosts] = useState<Post[]>([]);
const [loading, setLoading] = useState(false);
```

**Cuándo usar:**

- Para datos que cambian y afectan la UI
- Para controlar formularios
- Para estados de carga, errores, etc.

#### 2. `useEffect` - Efectos Secundarios

Ejecuta código después de que el componente se renderiza.

```typescript
useEffect(() => {
  // Código a ejecutar
  fetchData();

  // Cleanup (opcional)
  return () => {
    // Limpieza
  };
}, [dependencias]); // Se ejecuta cuando cambian estas dependencias
```

**Casos de uso:**

- Llamados a API
- Suscripciones
- Timers
- Acceso a localStorage

**Array de dependencias:**

- `[]` - Solo se ejecuta al montar el componente
- `[variable]` - Se ejecuta cuando cambia esa variable
- Sin array - Se ejecuta en cada render (¡cuidado!)

#### 3. `useRouter` - Navegación (Next.js)

Hook de Next.js para navegación programática.

```typescript
const router = useRouter();

// Navegar a otra página
router.push("/posts");

// Navegar con reemplazo (no agrega a historial)
router.replace("/login");

// Ir atrás
router.back();
```

#### 4. `useParams` - Parámetros de URL (Next.js)

Obtiene parámetros dinámicos de la URL.

```typescript
// En /posts/[id]/page.tsx
const params = useParams();
const postId = params.id as string;
```

---

## 🗂️ Next.js App Router

### Estructura de Carpetas y Rutas

Next.js usa un sistema de **file-based routing**. La estructura de carpetas = rutas de la app.

```
app/
├── page.tsx                    → / (raíz)
├── layout.tsx                  → Layout para todas las páginas
├── (general)/                  → Grupo de rutas (no afecta URL)
│   ├── login/
│   │   └── page.tsx           → /login
│   └── posts/
│       ├── page.tsx           → /posts
│       └── [id]/
│           └── page.tsx       → /posts/123 (ruta dinámica)
```

### Archivos Especiales

#### `page.tsx` - Define una Ruta

```typescript
// app/posts/page.tsx
export default function PostsPage() {
  return <div>Feed de Posts</div>;
}
```

**URL:** `/posts`

#### `layout.tsx` - Layout Compartido

```typescript
// app/layout.tsx
export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="es">
      <body>
        <Header />
        {children} {/* Aquí se renderiza page.tsx */}
        <Footer />
      </body>
    </html>
  );
}
```

#### Rutas Dinámicas `[parametro]`

```typescript
// app/posts/[id]/page.tsx
export default function PostDetailPage() {
  const params = useParams();
  const id = params.id; // Obtiene el ID de la URL

  return <div>Post ID: {id}</div>;
}
```

**URLs que coinciden:**

- `/posts/1`
- `/posts/abc123`
- `/posts/cualquier-cosa`

#### Grupos de Rutas `(nombre)`

```
app/
├── (auth)/
│   ├── login/
│   └── register/
└── (dashboard)/
    ├── posts/
    └── profile/
```

- Los paréntesis NO aparecen en la URL
- Útil para organizar código
- Pueden tener su propio `layout.tsx`

### Client vs Server Components

#### Server Components (por defecto)

```typescript
// No necesita "use client"
export default async function Page() {
  const data = await fetch("..."); // Puede hacer fetch directo
  return <div>{data}</div>;
}
```

#### Client Components

```typescript
"use client"; // ← Obligatorio al principio

import { useState } from "react";

export default function Page() {
  const [count, setCount] = useState(0);
  return <button onClick={() => setCount(count + 1)}>{count}</button>;
}
```

**Usa "use client" cuando necesites:**

- Hooks de React (useState, useEffect, etc.)
- Event handlers (onClick, onChange, etc.)
- Browser APIs (window, localStorage, etc.)
- Context API

---

## 🔄 Manejo de Estado y Context

### Context API - Estado Global

#### ¿Qué es Context?

Context permite **compartir datos entre componentes sin pasar props** manualmente en cada nivel.

**Sin Context (Props Drilling):**

```
App → Header → UserMenu → Avatar
 ↓       ↓         ↓         ↓
user   user      user     user (necesita user pero viene de arriba)
```

**Con Context:**

```
<AuthProvider>
  App → Header → UserMenu → Avatar
                              ↓
                         useAuth() ← Obtiene user directamente
</AuthProvider>
```

#### Crear un Context

**1. Crear el Context (`AuthContext.tsx`)**

```typescript
"use client";

import { createContext, useContext, useState, ReactNode } from "react";

// Tipo de datos del contexto
interface AuthContextType {
  user: User | null;
  login: (user: User) => void;
  logout: () => void;
}

// Crear el contexto
const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Proveedor del contexto
export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);

  const login = (userData: User) => {
    setUser(userData);
    localStorage.setItem("user", JSON.stringify(userData));
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem("user");
  };

  return (
    <AuthContext.Provider value={{ user, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

// Hook personalizado para usar el contexto
export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth debe usarse dentro de AuthProvider");
  }
  return context;
}
```

**2. Envolver la App con el Provider (`layout.tsx`)**

```typescript
import { AuthProvider } from "./contexts/AuthContext";

export default function RootLayout({ children }) {
  return (
    <html>
      <body>
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  );
}
```

**3. Usar el Context en cualquier componente**

```typescript
"use client";

import { useAuth } from "../contexts/AuthContext";

export default function Profile() {
  const { user, logout } = useAuth();

  return (
    <div>
      <p>Hola {user?.name}</p>
      <button onClick={logout}>Salir</button>
    </div>
  );
}
```

### Cuándo usar Context vs Props

**Usa Props cuando:**

- Datos que solo necesitan 1-2 componentes
- Componentes muy acoplados (padre-hijo directo)
- Quieres reutilizar componentes con diferentes datos

**Usa Context cuando:**

- Datos globales (usuario, tema, idioma)
- Muchos componentes necesitan los mismos datos
- Evitar props drilling profundo

---

## 🧩 Componentes y Props

### Props - Pasar Datos a Componentes

Las **props** (propiedades) son la forma de pasar datos de un componente padre a un hijo.

#### Definir Props con TypeScript

```typescript
interface ButtonProps {
  text: string;
  onClick: () => void;
  disabled?: boolean; // ? = opcional
}

export default function Button({
  text,
  onClick,
  disabled = false,
}: ButtonProps) {
  return (
    <button onClick={onClick} disabled={disabled}>
      {text}
    </button>
  );
}
```

#### Usar el Componente

```typescript
<Button text="Guardar" onClick={() => console.log("Click")} disabled={false} />
```

### Children - Contenido Anidado

`children` es una prop especial que representa el contenido entre las etiquetas de apertura y cierre.

```typescript
interface CardProps {
  title: string;
  children: React.ReactNode;
}

function Card({ title, children }: CardProps) {
  return (
    <div className="card">
      <h2>{title}</h2>
      <div>{children}</div>
    </div>
  );
}

// Uso:
<Card title="Mi Tarjeta">
  <p>Este contenido va en children</p>
  <button>Click</button>
</Card>;
```

### Callbacks - Comunicación Hijo → Padre

Para que un hijo notifique al padre, pasamos funciones como props.

```typescript
// Componente Padre
function ParentComponent() {
  const [data, setData] = useState([]);

  const handleNewData = (newItem: Item) => {
    setData([...data, newItem]);
  };

  return <ChildComponent onNewData={handleNewData} />;
}

// Componente Hijo
interface ChildProps {
  onNewData: (item: Item) => void;
}

function ChildComponent({ onNewData }: ChildProps) {
  const handleSubmit = () => {
    const newItem = { id: 1, name: "Test" };
    onNewData(newItem); // Notifica al padre
  };

  return <button onClick={handleSubmit}>Agregar</button>;
}
```

### Componentización - Cuándo Separar

**Separa en componentes cuando:**

1. El código se repite
2. Una sección tiene lógica compleja
3. Quieres reutilizar la UI
4. El componente es muy grande (>200 líneas)

**Ejemplo de Refactorización:**

**Antes (todo en una página):**

```typescript
export default function PostsPage() {
  const [posts, setPosts] = useState([]);
  const [newPost, setNewPost] = useState("");

  return (
    <div>
      {/* Formulario */}
      <form onSubmit={handleSubmit}>
        <input value={newPost} onChange={(e) => setNewPost(e.target.value)} />
        <button>Crear</button>
      </form>

      {/* Lista */}
      <div>
        {posts.map((post) => (
          <div key={post.id}>
            <h3>{post.title}</h3>
            <p>{post.content}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
```

**Después (componentizado):**

```typescript
// PostsPage.tsx
export default function PostsPage() {
  const [posts, setPosts] = useState([]);

  return (
    <div>
      <CreatePostForm onPostCreated={handlePostCreated} />
      <PostsList posts={posts} />
    </div>
  );
}

// CreatePostForm.tsx
export default function CreatePostForm({ onPostCreated }) {
  const [newPost, setNewPost] = useState("");
  // ... lógica del formulario
}

// PostsList.tsx
export default function PostsList({ posts }) {
  return (
    <div>
      {posts.map((post) => (
        <PostCard key={post.id} post={post} />
      ))}
    </div>
  );
}
```

---

## 🛣️ Rutas y Navegación

### Navegación con Link

**Link** es el componente de Next.js para navegación del lado del cliente (SPA).

```typescript
import Link from 'next/link';

<Link href="/posts">
  Ver Posts
</Link>

<Link href={`/posts/${post.id}`}>
  Ver Post {post.id}
</Link>
```

**¡Importante!** Usa `Link` en lugar de `<a>` para:

- Navegación más rápida (sin recargar página)
- Prefetching automático
- Mantener estado de la aplicación

### Navegación Programática

Usa `useRouter` para navegar desde JavaScript.

```typescript
"use client";

import { useRouter } from "next/navigation";

export default function LoginForm() {
  const router = useRouter();

  const handleLogin = async () => {
    const success = await login();
    if (success) {
      router.push("/dashboard"); // Navegar
    }
  };

  return <button onClick={handleLogin}>Login</button>;
}
```

### Parámetros de Búsqueda (Query Params)

```typescript
// Navegar con query params
router.push("/posts?filter=active&sort=date");

// Leer query params
import { useSearchParams } from "next/navigation";

const searchParams = useSearchParams();
const filter = searchParams.get("filter"); // 'active'
const sort = searchParams.get("sort"); // 'date'
```

### Protección de Rutas

Redirigir si el usuario no está autenticado:

```typescript
"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "../contexts/AuthContext";

export default function ProtectedPage() {
  const router = useRouter();
  const { user, isLoading } = useAuth();

  useEffect(() => {
    if (!isLoading && !user) {
      router.push("/login");
    }
  }, [user, isLoading, router]);

  if (isLoading) return <Loading />;
  if (!user) return null;

  return <div>Contenido protegido</div>;
}
```

---

## 🌐 Llamados a API

### Fetch Básico

```typescript
const response = await fetch("http://localhost:8000/posts");
const data = await response.json();
```

### Con Autenticación (JWT)

```typescript
const token = localStorage.getItem("token");

const response = await fetch("http://localhost:8000/posts", {
  headers: {
    Authorization: `Bearer ${token}`,
  },
});
```

### POST Request

```typescript
const newPost = {
  title: "Mi Post",
  content: "Contenido...",
};

const response = await fetch("http://localhost:8000/posts", {
  method: "POST",
  headers: {
    "Content-Type": "application/json",
    Authorization: `Bearer ${token}`,
  },
  body: JSON.stringify(newPost),
});

if (response.ok) {
  const createdPost = await response.json();
  console.log("Post creado:", createdPost);
}
```

### PUT Request (Actualizar)

```typescript
const updatedPost = {
  ...existingPost,
  title: "Nuevo Título",
};

await fetch(`http://localhost:8000/posts/${postId}`, {
  method: "PUT",
  headers: {
    "Content-Type": "application/json",
    Authorization: `Bearer ${token}`,
  },
  body: JSON.stringify(updatedPost),
});
```

### Manejo de Errores

```typescript
async function fetchPosts() {
  try {
    const response = await fetch("http://localhost:8000/posts", {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    if (!response.ok) {
      throw new Error("Error al cargar posts");
    }

    const data = await response.json();
    setPosts(data);
  } catch (error) {
    console.error("Error:", error);
    setError("No se pudieron cargar los posts");
  }
}
```

### Patrón Completo de Llamado a API

```typescript
"use client";

import { useEffect, useState } from "react";

export default function PostsPage() {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchPosts();
  }, []);

  const fetchPosts = async () => {
    try {
      setLoading(true);
      setError("");

      const token = localStorage.getItem("token");
      const response = await fetch("http://localhost:8000/posts", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        throw new Error("Error al cargar");
      }

      const data = await response.json();
      setPosts(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div>Cargando...</div>;
  if (error) return <div>Error: {error}</div>;

  return (
    <div>
      {posts.map((post) => (
        <div key={post.id}>{post.title}</div>
      ))}
    </div>
  );
}
```

---

## 🔐 Autenticación y Protección de Rutas

### Flujo de Autenticación JWT

1. **Login:** Usuario envía credenciales
2. **Backend valida** y retorna token JWT
3. **Frontend guarda** token en localStorage
4. **Todas las peticiones** incluyen el token en header `Authorization`
5. **Logout:** Eliminar token de localStorage

### Implementación Completa

#### 1. Página de Login

```typescript
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "../contexts/AuthContext";

export default function LoginPage() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const router = useRouter();
  const { login } = useAuth();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      // 1. Obtener token del backend
      const response = await fetch("http://localhost:8000/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });

      if (!response.ok) {
        throw new Error("Credenciales incorrectas");
      }

      const { token, user } = await response.json();

      // 2. Guardar en contexto (que guarda en localStorage)
      login(user, token);

      // 3. Redirigir
      router.push("/posts");
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <form onSubmit={handleLogin}>
      <input
        type="text"
        value={username}
        onChange={(e) => setUsername(e.target.value)}
        placeholder="Usuario"
      />
      <input
        type="password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        placeholder="Contraseña"
      />
      {error && <p>{error}</p>}
      <button type="submit">Iniciar Sesión</button>
    </form>
  );
}
```

#### 2. Context de Autenticación

```typescript
"use client";

import { createContext, useContext, useState, useEffect } from "react";

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  // Cargar de localStorage al iniciar
  useEffect(() => {
    const savedUser = localStorage.getItem("user");
    const savedToken = localStorage.getItem("token");

    if (savedUser && savedToken) {
      setUser(JSON.parse(savedUser));
      setToken(savedToken);
    }
    setIsLoading(false);
  }, []);

  const login = (userData, authToken) => {
    setUser(userData);
    setToken(authToken);
    localStorage.setItem("user", JSON.stringify(userData));
    localStorage.setItem("token", authToken);
  };

  const logout = () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem("user");
    localStorage.removeItem("token");
  };

  return (
    <AuthContext.Provider value={{ user, token, login, logout, isLoading }}>
      {children}
    </AuthContext.Provider>
  );
}
```

#### 3. Proteger Páginas

```typescript
"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "../contexts/AuthContext";

export default function ProtectedPage() {
  const router = useRouter();
  const { user, isLoading } = useAuth();

  useEffect(() => {
    if (!isLoading && !user) {
      router.push("/login");
    }
  }, [user, isLoading, router]);

  if (isLoading) return <div>Cargando...</div>;
  if (!user) return null;

  return <div>Contenido protegido</div>;
}
```

#### 4. Incluir Token en Peticiones

```typescript
const { token } = useAuth();

const response = await fetch("http://localhost:8000/posts", {
  headers: {
    Authorization: `Bearer ${token}`,
  },
});
```

---

## 🧪 Testing E2E y Data-TestIds

### ¿Qué son los Data-TestIds?

Los `data-testid` son atributos HTML que facilitan la selección de elementos en tests E2E.

```typescript
<button data-testid="login-button">
  Iniciar Sesión
</button>

<div data-testid="post-item-123">
  {/* Contenido del post */}
</div>
```

### Estrategia de Naming

**Patrón recomendado:**

```
{componente}-{accion/tipo}-{identificador}
```

**Ejemplos:**

```typescript
// Botones
data-testid="login-submit-button"
data-testid="post-create-button"
data-testid="comment-delete-button"

// Inputs
data-testid="username-input"
data-testid="password-input"
data-testid="post-content-input"

// Contenedores
data-testid="posts-list"
data-testid="post-item-{id}"
data-testid="comments-container"

// Mensajes
data-testid="error-message"
data-testid="success-message"
data-testid="loading-spinner"
```

### Implementación en Componentes

#### Formulario de Login

```typescript
export default function LoginForm({ onSubmit, error }) {
  return (
    <form data-testid="login-form" onSubmit={onSubmit}>
      <input data-testid="username-input" type="text" placeholder="Usuario" />
      <input
        data-testid="password-input"
        type="password"
        placeholder="Contraseña"
      />
      {error && <div data-testid="login-error-message">{error}</div>}
      <button data-testid="login-submit-button" type="submit">
        Iniciar Sesión
      </button>
    </form>
  );
}
```

#### Lista de Posts

```typescript
export default function PostsList({ posts }) {
  return (
    <div data-testid="posts-list">
      {posts.map((post) => (
        <div key={post.id} data-testid={`post-item-${post.id}`}>
          <h3 data-testid={`post-title-${post.id}`}>{post.title}</h3>
          <p data-testid={`post-content-${post.id}`}>{post.content}</p>
          <button data-testid={`post-view-button-${post.id}`}>
            Ver Detalles
          </button>
        </div>
      ))}
    </div>
  );
}
```

#### Estados de Carga

```typescript
if (loading) {
  return <div data-testid="loading-spinner">Cargando...</div>;
}

if (error) {
  return <div data-testid="error-message">{error}</div>;
}

if (posts.length === 0) {
  return <div data-testid="empty-state">No hay posts</div>;
}
```

### Testing con Playwright

```typescript
// tests/login.spec.ts
import { test, expect } from "@playwright/test";

test("usuario puede iniciar sesión", async ({ page }) => {
  await page.goto("http://localhost:3000/login");

  // Llenar formulario usando data-testid
  await page.getByTestId("username-input").fill("jdoe");
  await page.getByTestId("password-input").fill("123456");
  await page.getByTestId("login-submit-button").click();

  // Verificar redirección
  await expect(page).toHaveURL("http://localhost:3000/posts");

  // Verificar que cargó la lista
  await expect(page.getByTestId("posts-list")).toBeVisible();
});

test("muestra error con credenciales incorrectas", async ({ page }) => {
  await page.goto("http://localhost:3000/login");

  await page.getByTestId("username-input").fill("invalid");
  await page.getByTestId("password-input").fill("wrong");
  await page.getByTestId("login-submit-button").click();

  // Verificar mensaje de error
  await expect(page.getByTestId("login-error-message")).toBeVisible();
});
```

### Mejores Prácticas para E2E

1. **Usa data-testid en elementos clave:**

   - Botones de acción
   - Inputs de formulario
   - Contenedores de listas
   - Mensajes de error/éxito

2. **Nomenclatura consistente:**

   - Usa kebab-case: `post-create-button`
   - Sé específico: `login-submit-button` mejor que `submit`

3. **Incluye IDs dinámicos:**

   ```typescript
   data-testid={`post-${post.id}`}
   ```

4. **Estados importantes:**
   - Loading: `data-testid="loading"`
   - Error: `data-testid="error-message"`
   - Empty: `data-testid="empty-state"`

---

## ✅ Buenas Prácticas

### Estructura de Proyecto

```
app/
├── contexts/           # Context providers
├── components/         # Componentes reutilizables
├── types/             # TypeScript types
├── utils/             # Funciones helper
├── (auth)/            # Grupo de autenticación
│   ├── login/
│   └── register/
└── (dashboard)/       # Grupo de dashboard
    ├── posts/
    └── profile/
```

### Naming Conventions

**Archivos:**

- Componentes: `PascalCase.tsx` → `UserCard.tsx`
- Páginas: `page.tsx` (siempre minúscula)
- Context: `PascalContext.tsx` → `AuthContext.tsx`

**Variables:**

- `camelCase` para variables y funciones
- `PascalCase` para componentes y tipos
- `UPPER_CASE` para constantes

```typescript
const userName = "John";
const handleClick = () => {};
const API_URL = "http://api.com";
```

### TypeScript

**Define tipos para todo:**

```typescript
// ✅ Bueno
interface User {
  id: number;
  name: string;
}

const [user, setUser] = useState<User | null>(null);

// ❌ Malo
const [user, setUser] = useState(null);
```

**Props interfaces:**

```typescript
interface ButtonProps {
  text: string;
  onClick: () => void;
  disabled?: boolean;
}
```

### Manejo de Arrays

**Map con key:**

```typescript
// ✅ Siempre incluye key única
{
  posts.map((post) => <div key={post.id}>{post.title}</div>);
}

// ❌ Nunca uses index como key
{
  posts.map((post, index) => <div key={index}>{post.title}</div>);
}
```

**Agregar elemento:**

```typescript
// ✅ Spread operator
setPosts([...posts, newPost]);

// ❌ Push muta el array
posts.push(newPost);
setPosts(posts);
```

**Actualizar elemento:**

```typescript
setPosts(
  posts.map((post) => (post.id === updatedPost.id ? updatedPost : post))
);
```

**Eliminar elemento:**

```typescript
setPosts(posts.filter((post) => post.id !== deletedId));
```

### Conditional Rendering

```typescript
// Mostrar si existe
{
  user && <UserProfile user={user} />;
}

// Ternario
{
  loading ? <Spinner /> : <Content />;
}

// Múltiples condiciones
{
  loading ? <Spinner /> : error ? <Error message={error} /> : <Content />;
}
```

### Event Handlers

```typescript
// ✅ Función separada
const handleClick = () => {
  console.log('Clicked');
};

<button onClick={handleClick}>Click</button>

// ✅ Arrow function inline (para pasar parámetros)
<button onClick={() => handleDelete(post.id)}>
  Eliminar
</button>

// ❌ Llamar función directamente
<button onClick={handleClick()}>  // Se ejecuta al renderizar!
```

### Optimización

**useMemo para cálculos costosos:**

```typescript
const filteredPosts = useMemo(() => {
  return posts.filter((post) => post.active);
}, [posts]);
```

**useCallback para funciones:**

```typescript
const handleClick = useCallback(() => {
  doSomething();
}, [dependency]);
```

### Accesibilidad

```typescript
// Usar elementos semánticos
<button>Click</button>  // ✅
<div onClick={...}>Click</div>  // ❌

// Labels en inputs
<label htmlFor="username">Usuario</label>
<input id="username" type="text" />

// Alt en imágenes
<img src="..." alt="Descripción" />
```

---

## 📖 Checklist para Preparcial

### Antes de Empezar

- [ ] Leer bien los requisitos
- [ ] Identificar páginas necesarias
- [ ] Identificar componentes reutilizables
- [ ] Revisar si necesitan data-testid

### Durante el Desarrollo

- [ ] Crear estructura de carpetas correcta
- [ ] Usar TypeScript con tipos definidos
- [ ] Agregar "use client" donde sea necesario
- [ ] Implementar manejo de errores
- [ ] Agregar estados de carga
- [ ] Incluir data-testid en elementos clave

### Al Terminar

- [ ] Probar flujo completo en navegador
- [ ] Verificar rutas dinámicas funcionen
- [ ] Revisar que no haya errores en consola
- [ ] Confirmar autenticación funciona
- [ ] Validar que tests E2E puedan encontrar elementos

---

## 🎓 Recursos Adicionales

- **Next.js Docs:** https://nextjs.org/docs
- **React Docs:** https://react.dev
- **TypeScript Handbook:** https://www.typescriptlang.org/docs
- **Playwright Docs:** https://playwright.dev

---

**¡Mucha suerte en tu preparcial! 🚀**

Recuerda: La práctica hace al maestro. Intenta recrear partes del proyecto para afianzar conceptos.
