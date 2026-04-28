import NextAuth from "next-auth";
import GoogleProvider from "next-auth/providers/google";
import connectDB from "@/lib/db";
import User from "@/models/User";
import AdminEmail from "@/models/AdminEmail";

export const authOptions = {
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID || "",
      clientSecret: process.env.GOOGLE_CLIENT_SECRET || "",
    }),
  ],
  callbacks: {
    async signIn({ user, account }: any) {
      if (account.provider === "google") {
        await connectDB();
        
        // Check if user is in AdminEmail collection
        const adminEntry = await AdminEmail.findOne({ email: user.email });
        const role = adminEntry ? "admin" : "citizen";

        // Check if user exists in DB
        const existingUser = await User.findOne({ email: user.email });

        if (!existingUser) {
          await User.create({
            name: user.name,
            email: user.email,
            image: user.image,
            role: role,
          });
        } else if (existingUser.role !== role) {
          existingUser.role = role;
          await existingUser.save();
        }
        return true;
      }
      return false;
    },
    async jwt({ token, user }: any) {
      // User object is only passed on initial sign in
      if (user) {
        await connectDB();
        const dbUser = await User.findOne({ email: user.email });
        if (dbUser) {
          token.role = dbUser.role;
          token.village = dbUser.village;
          token.id = dbUser._id.toString();
        }
      }
      return token;
    },
    async session({ session, token }: any) {
      if (session.user) {
        session.user.role = token.role;
        session.user.village = token.village;
        session.user.id = token.id;
      }
      return session;
    },
  },
  pages: {
    signIn: "/login",
    error: "/login",
  },
  session: { strategy: "jwt" as const },
  secret: process.env.NEXTAUTH_SECRET,
};

export default NextAuth(authOptions);
