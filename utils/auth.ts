import { betterAuth } from "better-auth/minimal";
import { admin } from "better-auth/plugins";
import { drizzleAdapter } from "@better-auth/drizzle-adapter/relations-v2";
import { db } from "./db";
import * as schema from "./schema/auth";
import { loadConfig } from "./config";
import { APIError } from "better-auth";

const config = await loadConfig();
export const auth = betterAuth({
  database: drizzleAdapter(db, { provider: "pg", schema }),
  plugins: [
    admin({
      bannedUserMessage: (user) => { return `You have been banned from Newsroom.${user.banReason ? `\nReason: ${user.banReason}` : ""}${user.banExpires ? `\nExpires: ${new Date(user.banExpires).toLocaleString(undefined, { year: "2-digit", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", timeZoneName: "short" })}` : "\nExpires: Never"}`}
    })
  ],
  emailAndPassword: { enabled: true, disableSignUp: !config.features.signUps },
  socialProviders: {
    google: {
      enabled: (process.env.GOOGLE_CLIENT_ID !== undefined && process.env.GOOGLE_CLIENT_SECRET !== undefined),
      clientId: process.env.GOOGLE_CLIENT_ID || "",
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
      scope: ["https://www.googleapis.com/auth/drive.file"],
      accessType: "offline", 
      prompt: "select_account"
    }
  },
  account: { accountLinking: { enabled: true, trustedProviders: ["google"] } },
  user: { changeEmail: { enabled: true }, additionalFields: { readOnly: { type: "boolean", defaultValue: false, required: false, input: false } } },
  databaseHooks: { user: { create: { before: async (user) => checkLengthRqmts(user) }, update: { before: async (user) => checkLengthRqmts(user) } } },
  appName: "Newsroom"
});
// todo: actually make this enforce readOnly on user self-edit requests

async function checkLengthRqmts(user: Partial<{ name: string, email: string }>) {
  const config = await loadConfig();
  if (user.name && user.name.length > config.lengthLimits.names) throw new APIError("BAD_REQUEST", { message: `Your name is too long! It can be a maximum of ${config.lengthLimits.names}, yours is ${user.name.length}.` });
  if (user.email && user.email.length > config.lengthLimits.emails) throw new APIError("BAD_REQUEST", { message: `Your email is too long! It can be a maximum of ${config.lengthLimits.emails}, yours is ${user.email.length}.` });
}