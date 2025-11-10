export interface User {
  id: number;
  username: string;
  email: string;
  first_name: string;
  last_name: string;
  phone_number: string;
  address: string;
  is_active: boolean;
  password?: string;
}

export interface Comment {
  id: number;
  content: string;
  user_id: number;
  created_at: string;
}

export interface Post {
  id: number;
  content: string;
  created_at: string;
  user_id: number;
  comments: Comment[];
}
