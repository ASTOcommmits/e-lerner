import { pgTable, text, serial, integer, boolean, timestamp, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// User model with role-based access
export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
  name: text("name").notNull(),
  role: text("role", { enum: ["student", "teacher", "admin", "parent"] }).notNull().default("student"),
});

export const announcements = pgTable("announcements", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  content: text("content").notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  authorId: integer("author_id").notNull(),
  important: boolean("important").default(false),
  category: text("category"),
  audience: text("audience"),
});

export const assignments = pgTable("assignments", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  description: text("description").notNull(),
  dueDate: timestamp("due_date").notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  teacherId: integer("teacher_id").notNull(),
  classId: text("class_id"),
  status: text("status").default("active"),
});

export const materials = pgTable("materials", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  description: text("description").notNull(),
  fileUrl: text("file_url"),
  uploadedAt: timestamp("uploaded_at").notNull().defaultNow(),
  teacherId: integer("teacher_id").notNull(),
  classId: text("class_id"),
  category: text("category"),
});

export const events = pgTable("events", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  description: text("description").notNull(),
  startDate: timestamp("start_date").notNull(),
  endDate: timestamp("end_date").notNull(),
  location: text("location"),
  createdBy: integer("created_by").notNull(),
  important: boolean("important").default(false),
  category: text("category"),
});

export const weeklyTests = pgTable("weekly_tests", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  subject: text("subject").notNull(),
  description: text("description").notNull(),
  questions: jsonb("questions").notNull().$type<{
    question: string;
    options: string[];
    correctAnswer: string;
  }[]>(),
  teacherId: integer("teacher_id").notNull(),
  dueDate: timestamp("due_date").notNull(),
  resultsPublished: boolean("results_published").default(false).notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const testSubmissions = pgTable("test_submissions", {
  id: serial("id").primaryKey(),
  testId: integer("test_id").notNull(),
  studentId: integer("student_id").notNull(),
  answers: jsonb("answers").notNull().$type<string[]>(), // Array of selected answers
  score: integer("score").notNull(),
  totalScore: integer("total_score").notNull(),
  submittedAt: timestamp("submitted_at").notNull().defaultNow(),
});

export const parentStudents = pgTable("parent_students", {
  id: serial("id").primaryKey(),
  parentId: integer("parent_id").notNull(),
  studentId: integer("student_id").notNull(),
});

// Schema for insert operations
export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
  name: true,
  role: true,
});

export const insertAnnouncementSchema = createInsertSchema(announcements).pick({
  title: true,
  content: true,
  authorId: true,
  important: true,
  category: true,
  audience: true,
});

export const insertAssignmentSchema = createInsertSchema(assignments)
  .pick({
    title: true,
    description: true,
    dueDate: true,
    teacherId: true,
    classId: true,
    status: true,
  })
  .extend({
    dueDate: z.union([z.date(), z.string()]).transform((val) => {
      if (typeof val === 'string') {
        return new Date(val);
      }
      return val;
    }),
  })
  .transform((data) => {
    // Ensure dueDate is properly converted to Date object if it's a string
    const dueDate = typeof data.dueDate === 'string' ? new Date(data.dueDate) : data.dueDate;

    return {
      ...data,
      dueDate,
    };
  });

export const insertMaterialSchema = createInsertSchema(materials).pick({
  title: true,
  description: true,
  fileUrl: true,
  teacherId: true,
  classId: true,
  category: true,
}).extend({
  title: z.string().min(1, "Title is required"),
  description: z.string().min(1, "Description is required"),
  fileUrl: z.string().min(1, "File is required"),
  teacherId: z.number().int().positive(),
  classId: z.string().optional(),
  category: z.string().optional(),
});

export const insertEventSchema = createInsertSchema(events)
  .pick({
    title: true,
    description: true,
    startDate: true,
    endDate: true,
    location: true,
    createdBy: true,
    important: true,
    category: true,
  })
  .transform((data) => {
    // Ensure dates are properly converted to Date objects if they're strings
    const startDate = typeof data.startDate === 'string' ? new Date(data.startDate) : data.startDate;
    const endDate = typeof data.endDate === 'string' ? new Date(data.endDate) : data.endDate;

    return {
      ...data,
      startDate,
      endDate,
    };
  });

export const insertWeeklyTestSchema = createInsertSchema(weeklyTests).pick({
  title: true,
  subject: true,
  description: true,
  questions: true,
  teacherId: true,
  dueDate: true,
  resultsPublished: true,
}).extend({
  dueDate: z.union([z.date(), z.string()]).transform((val) => {
    if (typeof val === 'string') {
      return new Date(val);
    }
    return val;
  }),
  questions: z.array(z.object({
    question: z.string().min(1, "Question is required"),
    options: z.array(z.string().min(1, "Option is required")).min(2, "At least 2 options required"),
    correctAnswer: z.string().min(1, "Correct answer is required"),
  })).min(1, "At least one question is required"),
});


export const insertTestSubmissionSchema = createInsertSchema(testSubmissions).pick({
  testId: true,
  studentId: true,
  answers: true,
  score: true,
  totalScore: true,
  submittedAt: true,
});

export const insertParentStudentSchema = createInsertSchema(parentStudents).pick({
  parentId: true,
  studentId: true,
});

// Types for insert operations
export type InsertUser = z.infer<typeof insertUserSchema>;
export type InsertAnnouncement = z.infer<typeof insertAnnouncementSchema>;
export type InsertAssignment = z.infer<typeof insertAssignmentSchema>;
export type InsertMaterial = z.infer<typeof insertMaterialSchema>;
export type InsertEvent = z.infer<typeof insertEventSchema>;
export type InsertWeeklyTest = z.infer<typeof insertWeeklyTestSchema>;
export type InsertTestSubmission = z.infer<typeof insertTestSubmissionSchema>;
export type InsertParentStudent = z.infer<typeof insertParentStudentSchema>;

// Types for select operations
export type User = typeof users.$inferSelect;
export type Announcement = typeof announcements.$inferSelect;
export type Assignment = typeof assignments.$inferSelect;
export type Material = typeof materials.$inferSelect;
export type Event = typeof events.$inferSelect;
export type WeeklyTest = typeof weeklyTests.$inferSelect;
export type TestSubmission = typeof testSubmissions.$inferSelect;
export type ParentStudent = typeof parentStudents.$inferSelect;
