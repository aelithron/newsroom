import { integer, pgTable } from "drizzle-orm/pg-core";
import { articleTable, interviewTable } from "./main";
import { defineRelationsPart } from "drizzle-orm";

export const articleInterviews = pgTable("article_interviews", {
  articleID: integer().notNull().references(() => articleTable.id, { onDelete: "cascade" }),
  interviewID: integer().notNull().references(() => interviewTable.id, { onDelete: "cascade" })
});

export const relations = defineRelationsPart({ articleTable, interviewTable, articleInterviews }, (r) => ({
  articleTable: {
    interviews: r.many.interviewTable({
      from: r.articleTable.id.through(r.articleInterviews.articleID),
      to: r.interviewTable.id.through(r.articleInterviews.interviewID)
    })
  },
  interviewTable: {
    articles: r.many.articleTable({
      from: r.interviewTable.id.through(r.articleInterviews.articleID),
      to: r.articleTable.id.through(r.articleInterviews.interviewID)
    })
  }
}));