import { NextAuthOptions } from "next-auth";
import { connectToDatabase } from "./mongodb";
import Settings from "@/models/Settings";

export const authOptions: NextAuthOptions = {
  providers: [
    {
      id: "microsoft",
      name: "Microsoft 365",
      type: "oauth",
      wellKnown: `https://login.microsoftonline.com/${process.env.MICROSOFT_TENANT_ID || "common"}/v2.0/.well-known/openid-configuration`,
      clientId: process.env.MICROSOFT_CLIENT_ID,
      clientSecret: process.env.MICROSOFT_CLIENT_SECRET,
      authorization: {
        params: {
          scope:
            "openid profile email User.Read Contacts.ReadWrite Mail.ReadWrite Mail.Send Calendars.ReadWrite offline_access",
        },
      },
      profile(profile) {
        return {
          id: profile.sub,
          name: profile.name,
          email: profile.email,
          image: null,
        };
      },
    },
  ],
  callbacks: {
    async jwt({ token, account }) {
      if (account) {
        token.accessToken = account.access_token;
        token.refreshToken = account.refresh_token;
        token.expiresAt = account.expires_at;
      }
      return token;
    },
    async session({ session, token }) {
      session.accessToken = token.accessToken as string;
      return session;
    },
    async signIn({ account }) {
      if (account) {
        await connectToDatabase();
        await Settings.findOneAndUpdate(
          { key: "microsoft" },
          {
            key: "microsoft",
            value: {
              connected: true,
              accessToken: account.access_token,
              refreshToken: account.refresh_token,
              expiresAt: account.expires_at,
            },
          },
          { upsert: true }
        );
      }
      return true;
    },
  },
  pages: {
    signIn: "/settings",
  },
  secret: process.env.NEXTAUTH_SECRET,
};
