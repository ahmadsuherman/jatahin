import NextAuth from "next-auth";
import Google from "next-auth/providers/google";
import { activityConfigured, reportActivity } from "@/server/activity/reporter";
import { z } from "zod";
import { db } from "@/server/db";
const googleProfile = z.object({
  sub: z.string().min(1).max(255),
  email: z.email().max(254),
  email_verified: z.literal(true),
  name: z.string().max(120).optional(),
  picture: z.url().optional(),
});
export const { handlers, auth, signIn, signOut } = NextAuth({
  providers: [Google],
  session: { strategy: "jwt", maxAge: 7 * 24 * 60 * 60 },
  pages: { signIn: "/masuk", error: "/masuk" },
  callbacks: {
    async signIn({ account, profile }) {
      return (
        account?.provider === "google" &&
        googleProfile.safeParse(profile).success
      );
    },
    async jwt({ token, account, profile }) {
      if (account?.provider === "google") {
        const data = googleProfile.parse(profile);
        const prior = activityConfigured() ? await db.user.findUnique({where:{googleSubject:data.sub},select:{id:true}}) : undefined;
        const user = await db.user.upsert({
          where: { googleSubject: data.sub },
          create: {
            googleSubject: data.sub,
            email: data.email,
            name: data.name,
            image: data.picture,
          },
          update: { email: data.email, name: data.name, image: data.picture },
        });
        token.userId = user.id;
        if (activityConfigured()) {
          if (!prior) await reportActivity(user.id,{eventType:"user_registered",entityType:"user",entityId:user.id,idempotencyKey:"registration:"+user.id});
          await reportActivity(user.id,{eventType:"user_logged_in",entityType:"user",entityId:user.id});
        }
      }
      return token;
    },
    async session({ session, token }) {
      if (typeof token.userId === "string") session.user.id = token.userId;
      return session;
    },
  },
});
