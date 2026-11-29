type UserRole = "attendee" | "organizer";

interface ISignup {
  name: string;
  email: string;
  password: string;
  role?: UserRole;
}

interface ILogin {
  email: string;
  password: string;
}

interface IUser {
  id: number;
  name: string;
  email: string;
  password: string;
  role: UserRole;
  created_at: Date;
  updated_at: Date;
}

export type { UserRole, ISignup, ILogin, IUser };