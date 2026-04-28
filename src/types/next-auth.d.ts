import { DefaultSession } from "next-auth"

declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      role: string;
      village?: string;
    } & DefaultSession["user"]
  }

  interface User {
    role: string;
    village?: string;
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    id: string;
    role: string;
    village?: string;
  }
}
