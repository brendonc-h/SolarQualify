import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const leads = pgTable("leads", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  fullName: text("full_name").notNull(),
  email: text("email").notNull(),
  phone: text("phone").notNull(),
  address: text("address").notNull(),
  city: text("city").notNull(),
  zipCode: text("zip_code").notNull(),
  monthlyBill: integer("monthly_bill").notNull(),
  creditScore: integer("credit_score").notNull(),
  qualifies: text("qualifies").notNull(),
  billFileName: text("bill_file_name"),
  entryMethod: text("entry_method").notNull(),
  roofType: text("roof_type"),
  shading: text("shading"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertLeadSchema = createInsertSchema(leads).omit({
  id: true,
  createdAt: true,
}).extend({
  monthlyBill: z.number().min(1, "Monthly bill must be greater than 0"),
  creditScore: z.number().min(300).max(850),
  email: z.string().email("Invalid email address"),
  phone: z.string().min(10, "Phone number must be at least 10 digits"),
  zipCode: z.string().min(5, "ZIP code must be at least 5 digits"),
});

export type InsertLead = z.infer<typeof insertLeadSchema>;
export type Lead = typeof leads.$inferSelect;

export const billUploadSchema = z.object({
  file: z.instanceof(File).refine(
    (file) => file.size <= 10 * 1024 * 1024,
    "File size must be less than 10MB"
  ).refine(
    (file) => ["application/pdf", "image/jpeg", "image/png", "image/jpg"].includes(file.type),
    "File must be PDF, JPEG, or PNG"
  ),
});

export const manualEntrySchema = z.object({
  monthlyBill: z.number().min(1, "Monthly bill amount is required"),
  creditScore: z.number().min(300).max(850),
});

export const qualificationResultSchema = z.object({
  qualifies: z.boolean(),
  monthlyBill: z.number(),
  creditScore: z.number(),
  message: z.string(),
});

export type QualificationResult = z.infer<typeof qualificationResultSchema>;
