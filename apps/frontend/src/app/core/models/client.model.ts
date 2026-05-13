export interface Client {
  id: number;
  user_id: number;
  name: string;
  phone?: string | null;
  email?: string | null;
  created_at?: string;
}

export interface ClientPayload {
  name: string;
  phone?: string | null;
  email?: string | null;
}
