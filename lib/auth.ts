import { betterAuth, APIError } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { prisma } from "@/lib/prisma";
const createAuth = () => betterAuth({
  appName: "CreativeOS",
  baseURL: process.env.BETTER_AUTH_URL,
  secret: process.env.BETTER_AUTH_SECRET,
  database: prismaAdapter(prisma, {provider: "postgresql"}),
  emailAndPassword: {enabled: true, minPasswordLength: 10, disableSignUp: process.env.DISABLE_SIGNUP === "true"},
  databaseHooks: {user: {create: {before: async (user) => {
    const allowed = process.env.ALLOWED_SIGNUP_EMAIL?.trim().toLowerCase();
    if (allowed && user.email.toLowerCase() !== allowed) {
      throw new APIError("FORBIDDEN", { message: "Registrasi dibatasi untuk pemilik workspace." });
    }
    return {data:user};
  }}}},
});

let instance: ReturnType<typeof createAuth> | undefined;
export function getAuth(){if(!process.env.DATABASE_URL||!process.env.BETTER_AUTH_URL||!process.env.BETTER_AUTH_SECRET)throw new Error("Database dan Better Auth belum dikonfigurasi.");return instance ??= createAuth();}
export const authConfigured=()=>Boolean(process.env.DATABASE_URL&&process.env.BETTER_AUTH_URL&&process.env.BETTER_AUTH_SECRET);
