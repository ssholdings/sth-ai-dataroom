import type { NextAuthOptions } from "next-auth";
import GoogleProvider from "next-auth/providers/google";
import { config } from "./config";

export const authOptions: NextAuthOptions = {
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID || "",
      clientSecret: process.env.GOOGLE_CLIENT_SECRET || "",
    }),
  ],
  callbacks: {
    async signIn({ profile }) {
      // Block sign-in from non-STH Google accounts
      if (!profile?.email) return false;
      const domain = profile.email.split("@")[1];
      if (
        config.allowedDomains.length > 0 &&
        !config.allowedDomains.includes(domain)
      ) {
        return "/unauthorized";
      }
      return true;
    },
    async session({ session, token }) {
      if (session.user && token.sub) {
        (session.user as Record<string, unknown>).id = token.sub;
      }
      return session;
    },
    async jwt({ token, profile }) {
      if (profile) {
        token.email = profile.email;
      }
      return token;
    },
  },
  pages: {
    signIn: "/",
    error: "/",
  },
};
