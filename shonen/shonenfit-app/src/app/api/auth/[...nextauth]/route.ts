import NextAuth from "next-auth";
import GoogleProvider from "next-auth/providers/google";

const clientId = process.env.GOOGLE_CLIENT_ID;
const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
const nextAuthSecret = process.env.NEXTAUTH_SECRET;
const providers =
  clientId && clientSecret && nextAuthSecret
    ? [GoogleProvider({ clientId, clientSecret })]
    : [];

const handler = NextAuth({
  providers,
  secret: nextAuthSecret,
  session: { strategy: "jwt" },
  pages: { signIn: "/auth" },
});

export { handler as GET, handler as POST };
