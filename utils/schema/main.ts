import { integer, text, jsonb, pgTable, primaryKey, boolean, timestamp, pgEnum, varchar } from "drizzle-orm/pg-core";
import { account, user } from "./auth";
import { defineRelationsPart } from "drizzle-orm";

export const paperTable = pgTable("papers", {
  id: integer().primaryKey().generatedAlwaysAsIdentity(),
  name: text().notNull(),
  creator: text().references(() => user.id, { onDelete: "set null" }),
  createdAt: timestamp("created_at", { mode: "date", withTimezone: true }).notNull().defaultNow(),
  frozen: boolean().notNull().default(false)
});

export const roleEnum = pgEnum("role", ["reader", "writer", "manager"]);
export const staffTable = pgTable("staff", {
  paperID: integer("paper_id").notNull().references(() => paperTable.id, { onDelete: "cascade" }),
  userID: text("user_id").notNull().references(() => user.id, { onDelete: "cascade" }),
  role: roleEnum().notNull().default("reader"),
  joinedAt: timestamp("joined_at", { mode: "date", withTimezone: true }).notNull().defaultNow()
}, (t) => [primaryKey({ columns: [t.paperID, t.userID] })]);

export const inviteStatusEnum = pgEnum("invite_status", ["pending", "declined", "accepted"])
export const inviteTable = pgTable("invites", {
  id: integer().primaryKey().generatedAlwaysAsIdentity(),
  paperID: integer("paper_id").notNull().references(() => paperTable.id, { onDelete: "cascade" }),
  email: text().notNull(),
  status: inviteStatusEnum().notNull().default("pending"),
  role: roleEnum().notNull().default("reader"),
  sentAt: timestamp("sent_at", { mode: "date", withTimezone: true }).notNull().defaultNow(),
  inviter: text().references(() => user.id, { onDelete: "set null" }),
  adminSent: boolean("admin_sent").notNull().default(false)
});

export const interviewQuestionTable = pgTable("interview_questions", {
  id: integer().primaryKey().generatedAlwaysAsIdentity(),
  paperID: integer("paper_id").notNull().references(() => paperTable.id, { onDelete: "cascade" }),
  question: text().notNull(),
  enabled: boolean().notNull().default(true)
});

export const interviewTable = pgTable("interviews", {
  id: integer().primaryKey().generatedAlwaysAsIdentity(),
  paperID: integer("paper_id").notNull().references(() => paperTable.id, { onDelete: "cascade" }),
  name: text(),
  responses: jsonb().notNull().$type<{ q: number, a: string }[]>(),
  createdAt: timestamp("created_at", { mode: "date", withTimezone: true }).notNull().defaultNow()
});

export const articleStatus = pgEnum("article_status", ["draft", "pending", "published"]);
export const articleMode = pgEnum("article_mode", ["plain", "markdown", "gdocs"]);
export const articleTable = pgTable("articles", {
  id: integer().primaryKey().generatedAlwaysAsIdentity(),
  paperID: integer("paper_id").notNull().references(() => paperTable.id, { onDelete: "cascade" }),
  title: text().notNull(),
  createdAt: timestamp("created_at", { mode: "date", withTimezone: true }).notNull().defaultNow(),
  assigned: text().references(() => user.id, { onDelete: "set null" }),
  status: articleStatus().notNull().default("draft"),
  mode: articleMode().notNull().default("plain"),
  body: text()
});

export const articleInterviews = pgTable("article_interviews", {
  articleID: integer().notNull().references(() => articleTable.id, { onDelete: "cascade" }),
  interviewID: integer().notNull().references(() => interviewTable.id, { onDelete: "cascade" })
}, (t) => [primaryKey({ columns: [t.articleID, t.interviewID] })]);

export const articleGoogleDocs = pgTable("article_gdocs", {
  articleID: integer().primaryKey().references(() => articleTable.id, { onDelete: "cascade" }),
  account: text().notNull().references(() => account.id, { onDelete: "set null" }),
  docID: varchar("google_docs_id", { length: 255 }).notNull()
});

export const relations = defineRelationsPart({ staffTable, paperTable, articleTable, interviewTable, interviewQuestionTable, inviteTable, articleInterviews, articleGoogleDocs, account, user }, (r) => ({
  paperTable: {
    memberships: r.many.user({
      from: r.paperTable.id.through(r.staffTable.paperID),
      to: r.user.id.through(r.staffTable.userID)
    }),
    staff: r.many.staffTable({
      from: r.paperTable.id,
      to: r.staffTable.paperID
    }),
    invites: r.many.inviteTable({
      from: r.paperTable.id,
      to: r.inviteTable.paperID
    }),
    interviews: r.many.interviewTable({
      from: r.paperTable.id,
      to: r.interviewTable.paperID
    }),
    questions: r.many.interviewQuestionTable({
      from: r.paperTable.id,
      to: r.interviewQuestionTable.paperID
    }),
    articles: r.many.articleTable({
      from: r.paperTable.id,
      to: r.articleTable.paperID   
    })
  },
  staffTable: {
    user: r.one.user({
      from: r.staffTable.userID,
      to: r.user.id
    })
  },
  inviteTable: {
    paper: r.one.paperTable({
      from: r.inviteTable.paperID,
      to: r.paperTable.id
    }),
    user: r.one.user({
      from: r.inviteTable.email,
      to: r.user.email
    })
  },
  user: {
    papers: r.many.paperTable({
      from: r.user.id.through(r.staffTable.userID),
      to: r.paperTable.id.through(r.staffTable.paperID)
    }),
    staff: r.many.staffTable({
      from: r.user.id,
      to: r.staffTable.userID
    }),
    invites: r.many.inviteTable({
      from: r.user.email,
      to: r.inviteTable.email
    }),
    invitedPapers: r.many.paperTable({
      from: r.user.email.through(r.inviteTable.email),
      to: r.paperTable.id.through(r.inviteTable.paperID)
    }),
    invitingUsers: r.many.user({
      from: r.user.email.through(r.inviteTable.email),
      to: r.user.id.through(r.inviteTable.inviter) 
    })
  },
  articleTable: {
    paper: r.one.paperTable({
      from: r.articleTable.paperID,
      to: r.paperTable.id
    }),
    interviews: r.many.interviewTable({
      from: r.articleTable.id.through(r.articleInterviews.articleID),
      to: r.interviewTable.id.through(r.articleInterviews.interviewID)
    }),
    gdocs: r.one.articleGoogleDocs({
      from: r.articleTable.id,
      to: r.articleGoogleDocs.articleID
    })
  },
  interviewTable: {
    paper: r.one.paperTable({
      from: r.interviewTable.paperID,
      to: r.paperTable.id
    }),
    articles: r.one.articleTable({
      from: r.interviewTable.id.through(r.articleInterviews.articleID),
      to: r.articleTable.id.through(r.articleInterviews.interviewID)
    })
  },
  interviewQuestionTable: {
    paper: r.one.paperTable({
      from: r.interviewQuestionTable.paperID,
      to: r.paperTable.id
    })
  },
  articleGoogleDocs: {
    articles: r.one.articleTable({
      from: r.articleGoogleDocs.articleID,
      to: r.articleTable.id
    })
  },
}));