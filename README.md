# Preparcial Next.js - Sistema de Posts y Comentarios

Aplicación web desarrollada con Next.js 16 que consume una API REST para gestionar posts y comentarios con autenticación JWT.

## 🚀 Características

- **Autenticación JWT**: Sistema de login con validación de usuarios
- **Gestión de posts**: Crear y visualizar publicaciones en tiempo real
- **Sistema de comentarios**: Agregar comentarios a posts individuales
- **Contexto de autenticación**: React Context API para gestión global del estado de usuario
- **Arquitectura componentizada**: Componentes reutilizables y modularizados
- **Interfaz responsive**: Diseño adaptable con Tailwind CSS
- **Modo oscuro**: Soporte completo para tema claro y oscuro
- **TypeScript**: Código totalmente tipado para mayor seguridad

## 📋 Requisitos Previos

- Node.js 18+ instalado
- npm o yarn
- El backend (endpoint-preparcial) corriendo en http://localhost:8000

## 🛠️ Instalación

1. Clona el repositorio y navega a la carpeta del proyecto:

```bash
cd preparcial
```

2. Instala las dependencias:

```bash
npm install
```

3. Asegúrate de que el backend esté corriendo en el puerto 8000:

```bash
cd ../endpoint-preparcial
npm install
npm start
# El servidor estará corriendo en http://localhost:8000
```

4. Inicia el servidor de desarrollo de Next.js:

```bash
cd ../preparcial
npm run dev
```

5. Abre tu navegador en [http://localhost:3000](http://localhost:3000)

## 📱 Funcionalidades

### 🔐 Login

- **Ruta**: `/login`
- Autenticación con usuario y contraseña
- Validación de usuarios activos/inactivos
- Almacenamiento seguro con JWT tokens
- **Usuarios de prueba disponibles**:
  - `jdoe` / `123456`
  - `asmith` / `password`
  - `bwilson` / `secret`
  - `dtorres` / `torres!`
  - Y más...

### 📝 Feed de Posts

- **Ruta**: `/posts`
- Visualización de todos los posts en formato feed
- Crear nuevos posts con botón flotante
- Vista previa con contador de comentarios
- Navegación a detalles del post al hacer clic

### 💬 Detalle de Post

- **Ruta**: `/posts/[id]`
- Vista completa del post con información del autor
- Lista de todos los comentarios
- Formulario para agregar nuevos comentarios
- Botón para volver al feed

## 🏗️ Estructura del Proyecto

```
preparcial/
├── app/
│   ├── (general)/              # Grupo de rutas principales
│   │   ├── login/
│   │   │   └── page.tsx        # Página de login
│   │   └── posts/
│   │       ├── page.tsx        # Feed de posts
│   │       └── [id]/
│   │           └── page.tsx    # Detalle de post
│   │
│   ├── components/             # Componentes reutilizables
│   │   ├── AuthenticatedUser.tsx    # Header con info del usuario
│   │   ├── LoginForm.tsx            # Formulario de login
│   │   ├── CreatePostForm.tsx       # Crear posts
│   │   ├── PostsList.tsx            # Lista de posts
│   │   ├── CreateCommentForm.tsx    # Crear comentarios
│   │   └── CommentsList.tsx         # Lista de comentarios
│   │
│   ├── contexts/               # Contextos de React
│   │   └── AuthContext.tsx     # Contexto de autenticación global
│   │
│   ├── types/                  # Tipos TypeScript compartidos
│   │   └── index.ts
│   │
│   ├── globals.css             # Estilos globales
│   ├── layout.tsx              # Layout con AuthProvider
│   └── page.tsx                # Página de inicio (redirect)
│
├── public/                     # Archivos estáticos
├── next.config.ts              # Configuración de Next.js
├── package.json                # Dependencias
└── tsconfig.json               # Configuración de TypeScript
```

## 🧩 Componentes Principales

### AuthenticatedUser

Muestra información del usuario autenticado en el header:

- Avatar circular con iniciales
- Nombre completo
- Username con @
- Botón de cerrar sesión

### LoginForm

Formulario de inicio de sesión con:

- Validación de campos
- Manejo de errores
- Estados de carga
- Lista de usuarios de prueba

### CreatePostForm

Formulario para crear posts:

- Toggle para mostrar/ocultar
- Validación de contenido
- Callback después de crear

### PostsList

Lista de posts en formato feed:

- Cards clickeables
- Información del autor
- Contador de comentarios
- Navegación a detalle

### CreateCommentForm

Formulario para agregar comentarios:

- Input de texto
- Validación
- Actualización en tiempo real

### CommentsList

Lista de comentarios:

- Avatar con iniciales
- Información del autor
- Fecha de publicación
- Mensaje cuando no hay comentarios

## 🔌 API Endpoints Utilizados

- `POST /login` - Autenticación del sistema (obtener token JWT)
- `GET /users` - Obtener lista de usuarios (requiere token)
- `GET /posts` - Obtener lista de posts (requiere token)
- `POST /posts` - Crear un nuevo post (requiere token)
- `GET /posts/:id` - Obtener un post específico (requiere token)
- `PUT /posts/:id` - Actualizar un post/agregar comentarios (requiere token)

**Nota**: Los métodos DELETE están deshabilitados en el backend.

## 🎨 Tecnologías Utilizadas

- **Next.js 16**: Framework de React con App Router
- **React 19**: Biblioteca de UI con hooks y context
- **TypeScript**: Tipado estático completo
- **Tailwind CSS 4**: Framework de CSS utility-first
- **React Context API**: Gestión de estado global
- **json-server**: Backend mock API con JWT
- **jsonwebtoken**: Autenticación JWT

## 🔐 Autenticación y Contexto

La aplicación utiliza **React Context API** para gestionar el estado de autenticación:

- **AuthContext**: Provee el usuario y token a toda la aplicación
- **useAuth hook**: Hook personalizado para acceder al contexto
- **Persistencia**: Los datos se guardan en localStorage
- **Protección de rutas**: Redirección automática a login si no hay sesión

### Ejemplo de uso del contexto:

```typescript
import { useAuth } from "../contexts/AuthContext";

function MyComponent() {
  const { user, token, login, logout, isLoading } = useAuth();

  // Usar user y token en el componente
}
```

## 📝 Flujo de Autenticación

1. Usuario ingresa credenciales en `/login`
2. Backend valida y retorna token JWT
3. Frontend guarda usuario y token en contexto y localStorage
4. Todas las páginas protegidas verifican autenticación
5. Token se envía en header `Authorization: Bearer <token>`
6. Al cerrar sesión, se limpia el contexto y localStorage

## 🐛 Solución de Problemas

**Error de CORS:**
Asegúrate de que el backend esté configurado correctamente con CORS habilitado y corriendo en el puerto 8000.

**Error de conexión:**
Verifica que ambos servidores estén corriendo:

- Backend: http://localhost:8000
- Frontend: http://localhost:3000

**Datos no se actualizan:**
Asegúrate de que el archivo `db.json` del backend tenga permisos de escritura.

**Usuario no autenticado:**
Limpia el localStorage y vuelve a iniciar sesión:

```javascript
localStorage.clear();
```

## 🚀 Scripts Disponibles

```bash
npm run dev      # Inicia servidor de desarrollo
npm run build    # Crea build de producción
npm start        # Inicia servidor de producción
npm run lint     # Ejecuta ESLint
```

## 👨‍💻 Autor

Proyecto desarrollado para el preparcial de Computación en Internet III

## 📄 Licencia

Este proyecto es con fines educativos.
