export interface CustomAdapterUser {
  id: string;
  name: string;
  email: string;
  emailVerified: Date | null;
  image: string;
  lastLogin: Date | null;
  role: string;
}
