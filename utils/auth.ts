import { betterAuth } from "better-auth/minimal";
import { admin } from "better-auth/plugins";
import { drizzleAdapter } from "@better-auth/drizzle-adapter/relations-v2";
import { db } from "./db";
import * as schema from "./schema/auth";

export const auth = betterAuth({
  database: drizzleAdapter(db, { provider: "pg", schema }),
  plugins: [
    admin({
      bannedUserMessage: (user) => { return user.banReason ? `You have been banned from Newsroom. Reason: ${user.banReason}` : "You have been banned from Newsroom." }
    })
  ],
  emailAndPassword: { enabled: true },
  socialProviders: {
    google: {
      enabled: true,
      clientId: process.env.GOOGLE_CLIENT_ID || "",
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
      scope: ["https://www.googleapis.com/auth/drive.file"],
      accessType: "offline", 
      prompt: "select_account consent"
    }
  },
  account: { accountLinking: { enabled: true, trustedProviders: ["google"] } }
});