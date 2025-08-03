import { sql } from "drizzle-orm";
import { pgTable, text, varchar, decimal, timestamp, integer, jsonb, boolean, index } from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Session storage table for authentication
export const sessions = pgTable(
  "sessions",
  {
    sid: varchar("sid").primaryKey(),
    sess: jsonb("sess").notNull(),
    expire: timestamp("expire").notNull(),
  },
  (table) => [index("IDX_session_expire").on(table.expire)],
);

// Users table for authentication and collaboration
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: varchar("email").unique(),
  firstName: varchar("first_name"),
  lastName: varchar("last_name"),
  profileImageUrl: varchar("profile_image_url"),
  role: varchar("role").notNull().default("user"), // admin, manager, sales, user
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const clients = pgTable("clients", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  category: text("category").notNull(), // 'general_contractor', 'property_manager', 'end_user'
  email: text("email"),
  phone: text("phone"),
  address: text("address"),
  contactPerson: text("contact_person"),
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const projects = pgTable("projects", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  clientId: varchar("client_id").notNull().references(() => clients.id),
  status: text("status").notNull(), // 'lead', 'proposal', 'awarded', 'complete'
  estimatedValue: decimal("estimated_value", { precision: 12, scale: 2 }),
  description: text("description"),
  startDate: timestamp("start_date"),
  endDate: timestamp("end_date"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const communications = pgTable("communications", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  clientId: varchar("client_id").notNull().references(() => clients.id),
  projectId: varchar("project_id").references(() => projects.id),
  type: text("type").notNull(), // 'call', 'email', 'meeting', 'note', 'gift_interaction'
  subject: text("subject").notNull(),
  content: text("content").notNull(),
  // Gift interaction specific fields
  giftType: text("gift_type"), // 'lunch', 'golf', 'office_drop_off', 'event', 'other'
  expense: decimal("expense", { precision: 10, scale: 2 }), // Cost of the gift/activity
  expectedOutcome: text("expected_outcome"), // What we hope to achieve
  actualOutcome: text("actual_outcome"), // What actually happened
  roiNotes: text("roi_notes"), // Analysis of return on investment
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Project conversations for collaboration
export const projectConversations = pgTable("project_conversations", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  projectId: varchar("project_id").notNull().references(() => projects.id),
  userId: varchar("user_id").notNull().references(() => users.id),
  message: text("message").notNull(),
  attachmentPath: varchar("attachment_path"), // Path to uploaded file
  attachmentName: varchar("attachment_name"), // Original filename
  attachmentSize: varchar("attachment_size"), // File size in bytes
  createdAt: timestamp("created_at").defaultNow().notNull()
});

// Document management for projects and clients
export const documents = pgTable("documents", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  description: text("description"),
  category: text("category").notNull(), // 'contract', 'proposal', 'photo', 'specification', 'permit', 'invoice', 'other'
  fileType: varchar("file_type").notNull(), // MIME type
  fileSize: integer("file_size").notNull(), // File size in bytes
  fileName: varchar("file_name").notNull(), // Original filename
  filePath: varchar("file_path").notNull(), // Object storage path
  clientId: varchar("client_id").references(() => clients.id),
  projectId: varchar("project_id").references(() => projects.id),
  uploadedBy: varchar("uploaded_by").notNull().references(() => users.id),
  isPublic: boolean("is_public").notNull().default(false), // Whether document is visible to clients
  tags: text("tags").array().default([]), // Searchable tags
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// Project team members for collaboration
export const projectTeamMembers = pgTable("project_team_members", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  projectId: varchar("project_id").notNull().references(() => projects.id),
  userId: varchar("user_id").notNull().references(() => users.id),
  role: varchar("role").notNull().default("member"), // lead, member, observer
  addedAt: timestamp("added_at").defaultNow().notNull()
});

// Relations
export const usersRelations = relations(users, ({ many }) => ({
  projectConversations: many(projectConversations),
  projectTeamMembers: many(projectTeamMembers),
  documents: many(documents),
}));

export const projectsRelations = relations(projects, ({ one, many }) => ({
  client: one(clients, {
    fields: [projects.clientId],
    references: [clients.id],
  }),
  communications: many(communications),
  conversations: many(projectConversations),
  teamMembers: many(projectTeamMembers),
  documents: many(documents),
}));

export const clientsRelations = relations(clients, ({ many }) => ({
  projects: many(projects),
  communications: many(communications),
  documents: many(documents),
}));

export const communicationsRelations = relations(communications, ({ one }) => ({
  client: one(clients, {
    fields: [communications.clientId],
    references: [clients.id],
  }),
  project: one(projects, {
    fields: [communications.projectId],
    references: [projects.id],
  }),
}));

export const projectConversationsRelations = relations(projectConversations, ({ one }) => ({
  project: one(projects, {
    fields: [projectConversations.projectId],
    references: [projects.id],
  }),
  user: one(users, {
    fields: [projectConversations.userId],
    references: [users.id],
  }),
}));

export const projectTeamMembersRelations = relations(projectTeamMembers, ({ one }) => ({
  project: one(projects, {
    fields: [projectTeamMembers.projectId],
    references: [projects.id],
  }),
  user: one(users, {
    fields: [projectTeamMembers.userId],
    references: [users.id],
  }),
}));

export const documentsRelations = relations(documents, ({ one }) => ({
  client: one(clients, {
    fields: [documents.clientId],
    references: [clients.id],
  }),
  project: one(projects, {
    fields: [documents.projectId],
    references: [projects.id],
  }),
  uploadedByUser: one(users, {
    fields: [documents.uploadedBy],
    references: [users.id],
  }),
}));

// Zod schemas
export const insertClientSchema = createInsertSchema(clients).omit({
  id: true,
  createdAt: true,
});

export const insertProjectSchema = createInsertSchema(projects).omit({
  id: true,
  createdAt: true,
});

export const insertCommunicationSchema = createInsertSchema(communications).omit({
  id: true,
  createdAt: true,
});

export const insertUserSchema = createInsertSchema(users).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertProjectConversationSchema = createInsertSchema(projectConversations).omit({
  id: true,
  createdAt: true,
});

export const insertProjectTeamMemberSchema = createInsertSchema(projectTeamMembers).omit({
  id: true,
  addedAt: true,
});

export const insertDocumentSchema = createInsertSchema(documents).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

// Types
export type User = typeof users.$inferSelect;
export type UpsertUser = typeof users.$inferInsert;
export type InsertUser = z.infer<typeof insertUserSchema>;
export type Client = typeof clients.$inferSelect;
export type InsertClient = z.infer<typeof insertClientSchema>;
export type Project = typeof projects.$inferSelect;
export type InsertProject = z.infer<typeof insertProjectSchema>;  
export type Communication = typeof communications.$inferSelect;
export type InsertCommunication = z.infer<typeof insertCommunicationSchema>;
export type ProjectConversation = typeof projectConversations.$inferSelect;
export type InsertProjectConversation = z.infer<typeof insertProjectConversationSchema>;
export type ProjectTeamMember = typeof projectTeamMembers.$inferSelect;
export type InsertProjectTeamMember = z.infer<typeof insertProjectTeamMemberSchema>;
export type Document = typeof documents.$inferSelect;
export type InsertDocument = z.infer<typeof insertDocumentSchema>;

// Extended types for joined queries
export type ProjectWithClient = Project & {
  client: Client;
};

export type CommunicationWithClient = Communication & {
  client: Client;
  project?: Project;
};

export type ProjectConversationWithUser = ProjectConversation & {
  user: User;
};

export type ProjectWithDetails = Project & {
  client: Client;
  conversations: ProjectConversationWithUser[];
  teamMembers: (ProjectTeamMember & { user: User })[];
};

export type DocumentWithDetails = Document & {
  client?: Client;
  project?: Project;
  uploadedByUser: User;
};
