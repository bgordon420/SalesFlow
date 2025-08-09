import { randomUUID } from "crypto";
import { eq, desc, and, like, sql } from "drizzle-orm";
import { db } from "./db";
import { 
  clients,
  projects,
  communications,
  users,
  projectConversations,
  projectTeamMembers,
  folders,
  documents,
  clientNotes,
  followUpReminders,
  clientPreferences,
} from "@shared/schema";
import type { 
  Client, 
  InsertClient, 
  Project, 
  InsertProject, 
  Communication, 
  InsertCommunication,
  ProjectWithClient,
  CommunicationWithClient,
  User,
  UpsertUser,
  ProjectConversation,
  InsertProjectConversation,
  ProjectTeamMember,
  InsertProjectTeamMember,
  ProjectConversationWithUser,
  ProjectWithDetails,
  Folder,
  InsertFolder,
  FolderWithDetails,
  Document,
  InsertDocument,
  DocumentWithDetails,
  ClientNote,
  InsertClientNote,
  ClientNoteWithUser,
  FollowUpReminder,
  InsertFollowUpReminder,
  FollowUpReminderWithDetails,
  ClientPreferences,
  InsertClientPreferences,
  ClientWithRelationshipData
} from "@shared/schema";

export interface IStorage {
  // User operations (for authentication)
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;

  // Client operations
  getClients(): Promise<Client[]>;
  getClient(id: string): Promise<Client | undefined>;
  getClientById(id: string): Promise<Client | undefined>;
  createClient(client: InsertClient): Promise<Client>;
  updateClient(id: string, client: Partial<InsertClient>): Promise<Client | undefined>;
  deleteClient(id: string): Promise<boolean>;
  searchClients(query: string): Promise<Client[]>;
  getClientsByCategory(category: string): Promise<Client[]>;

  // Project operations
  getProjects(): Promise<ProjectWithClient[]>;
  getProject(id: string): Promise<ProjectWithClient | undefined>;
  getProjectsByClient(clientId: string): Promise<Project[]>;
  createProject(project: InsertProject): Promise<Project>;
  updateProject(id: string, project: Partial<InsertProject>): Promise<Project | undefined>;
  deleteProject(id: string): Promise<boolean>;
  getProjectsByStatus(status: string): Promise<ProjectWithClient[]>;

  // Communication operations
  getCommunications(): Promise<CommunicationWithClient[]>;
  getCommunication(id: string): Promise<CommunicationWithClient | undefined>;
  getCommunicationsByClient(clientId: string): Promise<CommunicationWithClient[]>;
  getCommunicationsByProject(projectId: string): Promise<CommunicationWithClient[]>;
  createCommunication(communication: InsertCommunication): Promise<Communication>;
  updateCommunication(id: string, communication: Partial<InsertCommunication>): Promise<Communication | undefined>;
  deleteCommunication(id: string): Promise<boolean>;
  getGiftInteractions(): Promise<Communication[]>;

  // Project collaboration operations
  getProjectConversations(projectId: string): Promise<ProjectConversationWithUser[]>;
  createProjectConversation(conversation: InsertProjectConversation): Promise<ProjectConversation>;
  getProjectTeamMembers(projectId: string): Promise<(ProjectTeamMember & { user: User })[]>;
  addProjectTeamMember(member: InsertProjectTeamMember): Promise<ProjectTeamMember>;
  removeProjectTeamMember(projectId: string, userId: string): Promise<boolean>;

  // Document operations
  getDocuments(): Promise<DocumentWithDetails[]>;
  getDocument(id: string): Promise<DocumentWithDetails | undefined>;
  getDocumentsByClient(clientId: string): Promise<DocumentWithDetails[]>;
  getDocumentsByProject(projectId: string): Promise<DocumentWithDetails[]>;
  createDocument(document: InsertDocument): Promise<Document>;
  updateDocument(id: string, document: Partial<InsertDocument>): Promise<Document | undefined>;
  deleteDocument(id: string): Promise<boolean>;
  searchDocuments(query: string): Promise<DocumentWithDetails[]>;
  getDocumentVersions(documentId: string): Promise<DocumentVersion[]>;

  // Dashboard metrics
  getDashboardMetrics(): Promise<{
    totalClients: number;
    activeProjects: number;
    pipelineValue: number;
    winRate: number;
    clientsByCategory: Record<string, number>;
    projectsByStatus: Record<string, number>;
    recentProjects: ProjectWithClient[];
  }>;

  // Client relationship management
  getClientNotes(clientId: string): Promise<ClientNoteWithUser[]>;
  createClientNote(note: InsertClientNote): Promise<ClientNote>;
  updateClientNote(id: string, note: Partial<InsertClientNote>): Promise<ClientNote | undefined>;
  deleteClientNote(id: string): Promise<boolean>;

  getFollowUpReminders(userId?: string): Promise<FollowUpReminderWithDetails[]>;
  getUpcomingReminders(userId?: string, days?: number): Promise<FollowUpReminderWithDetails[]>;
  createFollowUpReminder(reminder: InsertFollowUpReminder): Promise<FollowUpReminder>;
  updateFollowUpReminder(id: string, reminder: Partial<InsertFollowUpReminder>): Promise<FollowUpReminder | undefined>;
  completeFollowUpReminder(id: string, completedBy: string): Promise<FollowUpReminder | undefined>;
  deleteFollowUpReminder(id: string): Promise<boolean>;

  getClientPreferences(clientId: string): Promise<ClientPreferences | undefined>;
  upsertClientPreferences(preferences: InsertClientPreferences): Promise<ClientPreferences>;
  
  getClientWithRelationshipData(clientId: string): Promise<ClientWithRelationshipData | undefined>;
  
  // Move operations
  moveFolderToFolder(folderId: string, targetFolderId: string | null): Promise<void>;
  moveDocumentToFolder(documentId: string, targetFolderId: string | null): Promise<void>;
}

export class DatabaseStorage implements IStorage {

  // User operations for authentication
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(userData)
      .onConflictDoUpdate({
        target: users.id,
        set: {
          ...userData,
          updatedAt: new Date(),
        },
      })
      .returning();
    return user;
  }

  // Client operations
  async getClients(): Promise<Client[]> {
    return await db.select().from(clients).orderBy(desc(clients.createdAt));
  }

  async getClient(id: string): Promise<Client | undefined> {
    const [client] = await db.select().from(clients).where(eq(clients.id, id));
    return client;
  }

  async getClientById(id: string): Promise<Client | undefined> {
    const [client] = await db.select().from(clients).where(eq(clients.id, id));
    return client;
  }

  async createClient(insertClient: InsertClient): Promise<Client> {
    const [client] = await db.insert(clients).values(insertClient).returning();
    return client;
  }

  async updateClient(id: string, updates: Partial<InsertClient>): Promise<Client | undefined> {
    const [client] = await db
      .update(clients)
      .set(updates)
      .where(eq(clients.id, id))
      .returning();
    return client;
  }

  async deleteClient(id: string): Promise<boolean> {
    const result = await db.delete(clients).where(eq(clients.id, id));
    return (result.rowCount ?? 0) > 0;
  }

  async searchClients(query: string): Promise<Client[]> {
    return await db
      .select()
      .from(clients)
      .where(
        like(clients.name, `%${query}%`)
      )
      .orderBy(desc(clients.createdAt));
  }

  async getClientsByCategory(category: string): Promise<Client[]> {
    return await db
      .select()
      .from(clients)
      .where(eq(clients.category, category))
      .orderBy(desc(clients.createdAt));
  }

  // Project operations
  async getProjects(): Promise<ProjectWithClient[]> {
    const result = await db
      .select()
      .from(projects)
      .leftJoin(clients, eq(projects.clientId, clients.id))
      .orderBy(desc(projects.createdAt));
    
    return result.map(row => ({
      ...row.projects,
      client: row.clients!
    }));
  }

  async getProject(id: string): Promise<ProjectWithClient | undefined> {
    const [result] = await db
      .select()
      .from(projects)
      .leftJoin(clients, eq(projects.clientId, clients.id))
      .where(eq(projects.id, id));
    
    if (!result?.projects || !result?.clients) return undefined;
    
    return {
      ...result.projects,
      client: result.clients
    };
  }

  async getProjectsByClient(clientId: string): Promise<Project[]> {
    return await db
      .select()
      .from(projects)
      .where(eq(projects.clientId, clientId))
      .orderBy(desc(projects.createdAt));
  }

  async createProject(insertProject: InsertProject): Promise<Project> {
    const [project] = await db.insert(projects).values(insertProject).returning();
    return project;
  }

  async updateProject(id: string, updates: Partial<InsertProject>): Promise<Project | undefined> {
    const [project] = await db
      .update(projects)
      .set(updates)
      .where(eq(projects.id, id))
      .returning();
    return project;
  }

  async deleteProject(id: string): Promise<boolean> {
    const result = await db.delete(projects).where(eq(projects.id, id));
    return (result.rowCount ?? 0) > 0;
  }

  async getProjectsByStatus(status: string): Promise<ProjectWithClient[]> {
    const result = await db
      .select()
      .from(projects)
      .leftJoin(clients, eq(projects.clientId, clients.id))
      .where(eq(projects.status, status))
      .orderBy(desc(projects.createdAt));
    
    return result.map(row => ({
      ...row.projects,
      client: row.clients!
    }));
  }

  // Communication operations
  async getCommunications(): Promise<CommunicationWithClient[]> {
    const result = await db
      .select()
      .from(communications)
      .leftJoin(clients, eq(communications.clientId, clients.id))
      .leftJoin(projects, eq(communications.projectId, projects.id))
      .orderBy(desc(communications.createdAt));
    
    return result.map(row => ({
      ...row.communications,
      client: row.clients!,
      project: row.projects || undefined
    }));
  }

  async getCommunication(id: string): Promise<CommunicationWithClient | undefined> {
    const [result] = await db
      .select()
      .from(communications)
      .leftJoin(clients, eq(communications.clientId, clients.id))
      .leftJoin(projects, eq(communications.projectId, projects.id))
      .where(eq(communications.id, id));
    
    if (!result?.communications || !result?.clients) return undefined;
    
    return {
      ...result.communications,
      client: result.clients,
      project: result.projects || undefined
    };
  }

  async getCommunicationsByClient(clientId: string): Promise<CommunicationWithClient[]> {
    const result = await db
      .select()
      .from(communications)
      .leftJoin(clients, eq(communications.clientId, clients.id))
      .leftJoin(projects, eq(communications.projectId, projects.id))
      .where(eq(communications.clientId, clientId))
      .orderBy(desc(communications.createdAt));
    
    return result.map(row => ({
      ...row.communications,
      client: row.clients!,
      project: row.projects || undefined
    }));
  }

  async getCommunicationsByProject(projectId: string): Promise<CommunicationWithClient[]> {
    const result = await db
      .select()
      .from(communications)
      .leftJoin(clients, eq(communications.clientId, clients.id))
      .leftJoin(projects, eq(communications.projectId, projects.id))
      .where(eq(communications.projectId, projectId))
      .orderBy(desc(communications.createdAt));
    
    return result.map(row => ({
      ...row.communications,
      client: row.clients!,
      project: row.projects || undefined
    }));
  }

  async createCommunication(insertCommunication: InsertCommunication): Promise<Communication> {
    const [communication] = await db.insert(communications).values(insertCommunication).returning();
    return communication;
  }

  async updateCommunication(id: string, updates: Partial<InsertCommunication>): Promise<Communication | undefined> {
    const [communication] = await db
      .update(communications)
      .set(updates)
      .where(eq(communications.id, id))
      .returning();
    return communication;
  }

  async deleteCommunication(id: string): Promise<boolean> {
    const result = await db.delete(communications).where(eq(communications.id, id));
    return (result.rowCount ?? 0) > 0;
  }

  async getGiftInteractions(): Promise<Communication[]> {
    return await db
      .select()
      .from(communications)
      .where(eq(communications.type, 'gift_interaction'))
      .orderBy(desc(communications.createdAt));
  }

  // Project collaboration operations
  async getProjectConversations(projectId: string): Promise<ProjectConversationWithUser[]> {
    const result = await db
      .select()
      .from(projectConversations)
      .leftJoin(users, eq(projectConversations.userId, users.id))
      .where(eq(projectConversations.projectId, projectId))
      .orderBy(projectConversations.createdAt);
    
    return result.map(row => ({
      ...row.project_conversations,
      user: row.users!
    }));
  }

  async createProjectConversation(conversation: InsertProjectConversation): Promise<ProjectConversation> {
    const [result] = await db.insert(projectConversations).values(conversation).returning();
    return result;
  }

  async getProjectTeamMembers(projectId: string): Promise<(ProjectTeamMember & { user: User })[]> {
    const result = await db
      .select()
      .from(projectTeamMembers)
      .leftJoin(users, eq(projectTeamMembers.userId, users.id))
      .where(eq(projectTeamMembers.projectId, projectId))
      .orderBy(projectTeamMembers.addedAt);
    
    return result.map(row => ({
      ...row.project_team_members,
      user: row.users!
    }));
  }

  async addProjectTeamMember(member: InsertProjectTeamMember): Promise<ProjectTeamMember> {
    const [result] = await db.insert(projectTeamMembers).values(member).returning();
    return result;
  }

  async removeProjectTeamMember(projectId: string, userId: string): Promise<boolean> {
    const result = await db
      .delete(projectTeamMembers)
      .where(
        and(
          eq(projectTeamMembers.projectId, projectId),
          eq(projectTeamMembers.userId, userId)
        )
      );
    return (result.rowCount ?? 0) > 0;
  }

  // Folder operations
  async getFolders(): Promise<FolderWithDetails[]> {
    try {
      const folderList = await db
        .select()
        .from(folders)
        .leftJoin(clients, eq(folders.clientId, clients.id))
        .leftJoin(projects, eq(folders.projectId, projects.id))
        .innerJoin(users, eq(folders.createdBy, users.id))
        .orderBy(folders.name);
      
      return folderList.map(row => ({
        ...row.folders,
        client: row.clients || undefined,
        project: row.projects || undefined,
        createdByUser: row.users
      }));
    } catch (error) {
      console.error("Error fetching folders:", error);
      return [];
    }
  }

  async getFolder(id: string): Promise<FolderWithDetails | undefined> {
    try {
      const result = await db
        .select()
        .from(folders)
        .leftJoin(clients, eq(folders.clientId, clients.id))
        .leftJoin(projects, eq(folders.projectId, projects.id))
        .innerJoin(users, eq(folders.createdBy, users.id))
        .where(eq(folders.id, id))
        .limit(1);
      
      if (result.length === 0) return undefined;
      
      const row = result[0];
      return {
        ...row.folders,
        client: row.clients || undefined,
        project: row.projects || undefined,
        createdByUser: row.users
      };
    } catch (error) {
      console.error("Error fetching folder:", error);
      return undefined;
    }
  }

  async getFoldersByParent(parentId: string | null): Promise<FolderWithDetails[]> {
    try {
      const condition = parentId ? eq(folders.parentId, parentId) : sql`${folders.parentId} IS NULL`;
      
      const folderList = await db
        .select()
        .from(folders)
        .leftJoin(clients, eq(folders.clientId, clients.id))
        .leftJoin(projects, eq(folders.projectId, projects.id))
        .innerJoin(users, eq(folders.createdBy, users.id))
        .where(condition)
        .orderBy(folders.name);
      
      return folderList.map(row => ({
        ...row.folders,
        client: row.clients || undefined,
        project: row.projects || undefined,
        createdByUser: row.users
      }));
    } catch (error) {
      console.error("Error fetching folders by parent:", error);
      return [];
    }
  }

  async getFoldersByClient(clientId: string): Promise<FolderWithDetails[]> {
    try {
      const folderList = await db
        .select()
        .from(folders)
        .leftJoin(clients, eq(folders.clientId, clients.id))
        .leftJoin(projects, eq(folders.projectId, projects.id))
        .innerJoin(users, eq(folders.createdBy, users.id))
        .where(eq(folders.clientId, clientId))
        .orderBy(folders.name);
      
      return folderList.map(row => ({
        ...row.folders,
        client: row.clients || undefined,
        project: row.projects || undefined,
        createdByUser: row.users
      }));
    } catch (error) {
      console.error("Error fetching folders by client:", error);
      return [];
    }
  }

  async getFoldersByProject(projectId: string): Promise<FolderWithDetails[]> {
    try {
      const folderList = await db
        .select()
        .from(folders)
        .leftJoin(clients, eq(folders.clientId, clients.id))
        .leftJoin(projects, eq(folders.projectId, projects.id))
        .innerJoin(users, eq(folders.createdBy, users.id))
        .where(eq(folders.projectId, projectId))
        .orderBy(folders.name);
      
      return folderList.map(row => ({
        ...row.folders,
        client: row.clients || undefined,
        project: row.projects || undefined,
        createdByUser: row.users
      }));
    } catch (error) {
      console.error("Error fetching folders by project:", error);
      return [];
    }
  }

  async createFolder(folder: InsertFolder): Promise<Folder> {
    try {
      const [newFolder] = await db
        .insert(folders)
        .values({
          id: randomUUID(),
          ...folder,
        })
        .returning();
      return newFolder;
    } catch (error) {
      console.error("Error creating folder:", error);
      throw error;
    }
  }

  async updateFolder(id: string, folder: Partial<InsertFolder>): Promise<Folder | undefined> {
    try {
      const [updatedFolder] = await db
        .update(folders)
        .set({ ...folder, updatedAt: new Date() })
        .where(eq(folders.id, id))
        .returning();
      return updatedFolder;
    } catch (error) {
      console.error("Error updating folder:", error);
      return undefined;
    }
  }

  async deleteFolder(id: string): Promise<boolean> {
    try {
      const result = await db
        .delete(folders)
        .where(eq(folders.id, id));
      return (result.rowCount ?? 0) > 0;
    } catch (error) {
      console.error("Error deleting folder:", error);
      return false;
    }
  }

  async moveFolderToFolder(folderId: string, targetFolderId: string | null): Promise<void> {
    await db.update(folders)
      .set({ parentId: targetFolderId })
      .where(eq(folders.id, folderId));
  }

  async moveDocumentToFolder(documentId: string, targetFolderId: string | null): Promise<void> {
    await db.update(documents)
      .set({ folderId: targetFolderId })
      .where(eq(documents.id, documentId));
  }

  async searchFolders(query: string): Promise<FolderWithDetails[]> {
    try {
      const folderList = await db
        .select()
        .from(folders)
        .leftJoin(clients, eq(folders.clientId, clients.id))
        .leftJoin(projects, eq(folders.projectId, projects.id))
        .innerJoin(users, eq(folders.createdBy, users.id))
        .where(
          like(folders.name, `%${query}%`)
        )
        .orderBy(folders.name);
      
      return folderList.map(row => ({
        ...row.folders,
        client: row.clients || undefined,
        project: row.projects || undefined,
        createdByUser: row.users
      }));
    } catch (error) {
      console.error("Error searching folders:", error);
      return [];
    }
  }

  async getDocumentsByFolder(folderId: string | null): Promise<DocumentWithDetails[]> {
    try {
      const condition = folderId ? eq(documents.folderId, folderId) : sql`${documents.folderId} IS NULL`;
      
      const docs = await db
        .select()
        .from(documents)
        .leftJoin(folders, eq(documents.folderId, folders.id))
        .leftJoin(clients, eq(documents.clientId, clients.id))
        .leftJoin(projects, eq(documents.projectId, projects.id))
        .innerJoin(users, eq(documents.uploadedBy, users.id))
        .where(condition)
        .orderBy(documents.name);
      
      return docs.map(row => ({
        ...row.documents,
        folder: row.folders || undefined,
        client: row.clients || undefined,
        project: row.projects || undefined,
        uploadedByUser: row.users
      }));
    } catch (error) {
      console.error("Error fetching documents by folder:", error);
      return [];
    }
  }

  // Document operations
  async getDocuments(): Promise<DocumentWithDetails[]> {
    try {
      const docs = await db
        .select()
        .from(documents)
        .leftJoin(clients, eq(documents.clientId, clients.id))
        .leftJoin(projects, eq(documents.projectId, projects.id))
        .innerJoin(users, eq(documents.uploadedBy, users.id))
        .orderBy(desc(documents.createdAt));
      
      return docs.map(row => ({
        ...row.documents,
        client: row.clients || undefined,
        project: row.projects || undefined,
        uploadedByUser: row.users
      }));
    } catch (error) {
      console.error("Error fetching documents:", error); 
      return [];
    }
  }

  async getDocument(id: string): Promise<DocumentWithDetails | undefined> {
    try {
      const result = await db
        .select()
        .from(documents)
        .leftJoin(clients, eq(documents.clientId, clients.id))
        .leftJoin(projects, eq(documents.projectId, projects.id))
        .innerJoin(users, eq(documents.uploadedBy, users.id))
        .where(eq(documents.id, id))
        .limit(1);
      
      if (result.length === 0) return undefined;
      
      const row = result[0];
      return {
        ...row.documents,
        client: row.clients || undefined,
        project: row.projects || undefined,
        uploadedByUser: row.users
      };
    } catch (error) {
      console.error("Error fetching document:", error);
      return undefined;
    }
  }

  async getDocumentsByClient(clientId: string): Promise<DocumentWithDetails[]> {
    try {
      const docs = await db
        .select()
        .from(documents)
        .leftJoin(clients, eq(documents.clientId, clients.id))
        .leftJoin(projects, eq(documents.projectId, projects.id))
        .innerJoin(users, eq(documents.uploadedBy, users.id))
        .where(eq(documents.clientId, clientId))
        .orderBy(desc(documents.createdAt));
      
      return docs.map(row => ({
        ...row.documents,
        client: row.clients || undefined,
        project: row.projects || undefined,
        uploadedByUser: row.users
      }));
    } catch (error) {
      console.error("Error fetching documents by client:", error);
      return [];
    }
  }

  async getDocumentsByProject(projectId: string): Promise<DocumentWithDetails[]> {
    try {
      const docs = await db
        .select()
        .from(documents)
        .leftJoin(clients, eq(documents.clientId, clients.id))
        .leftJoin(projects, eq(documents.projectId, projects.id))
        .innerJoin(users, eq(documents.uploadedBy, users.id))
        .where(eq(documents.projectId, projectId))
        .orderBy(desc(documents.createdAt));
      
      return docs.map(row => ({
        ...row.documents,
        client: row.clients || undefined,
        project: row.projects || undefined,
        uploadedByUser: row.users
      }));
    } catch (error) {
      console.error("Error fetching documents by project:", error);
      return [];
    }
  }

  async createDocument(document: InsertDocument): Promise<Document> {
    try {
      const [newDocument] = await db
        .insert(documents)
        .values({
          id: randomUUID(),
          ...document,
        })
        .returning();
      return newDocument;
    } catch (error) {
      console.error("Error creating document:", error);
      throw error;
    }
  }

  async updateDocument(id: string, document: Partial<InsertDocument>): Promise<Document | undefined> {
    try {
      const [updatedDocument] = await db
        .update(documents)
        .set({
          ...document,
          updatedAt: new Date(),
        })
        .where(eq(documents.id, id))
        .returning();
      return updatedDocument;
    } catch (error) {
      console.error("Error updating document:", error);
      return undefined;
    }
  }

  async deleteDocument(id: string): Promise<boolean> {
    try {
      const result = await db
        .delete(documents)
        .where(eq(documents.id, id))
        .returning();
      return result.length > 0;
    } catch (error) {
      console.error("Error deleting document:", error);
      return false;
    }
  }

  async searchDocuments(query: string): Promise<DocumentWithDetails[]> {
    try {
      const docs = await db
        .select()
        .from(documents)
        .leftJoin(clients, eq(documents.clientId, clients.id))
        .leftJoin(projects, eq(documents.projectId, projects.id))
        .innerJoin(users, eq(documents.uploadedBy, users.id))
        .where(
          like(documents.name, `%${query}%`)
        )
        .orderBy(desc(documents.createdAt));
      
      return docs.map(row => ({
        ...row.documents,
        client: row.clients || undefined,
        project: row.projects || undefined,
        uploadedByUser: row.users
      }));
    } catch (error) {
      console.error("Error searching documents:", error);
      return [];
    }
  }

  // Dashboard metrics
  async getDashboardMetrics(): Promise<{
    totalClients: number;
    activeProjects: number;
    pipelineValue: number;
    winRate: number;
    clientsByCategory: Record<string, number>;
    projectsByStatus: Record<string, number>;
    recentProjects: ProjectWithClient[];
    roiMetrics: {
      grossMargin: number;
      avgCommissionRate: number;
      totalCommissionsEarned: number;
      avgPaybackPeriod: number;
      totalGiftInvestment: number;
      totalRevenueGenerated: number;
      roiPercentage: number;
    };
    cumulativeData: Array<{
      month: string;
      totalSpend: number;
      totalRevenue: number;
      netProfit: number;
    }>;
    upcomingDeadlines: Array<{
      id: string;
      title: string;
      dueDate: string;
      type: 'reminder' | 'project' | 'proposal';
      priority: string;
    }>;
    agingCommunications: Array<{
      clientName: string;
      lastContact: string;
      daysSinceContact: number;
      urgency: 'low' | 'medium' | 'high' | 'critical';
    }>;
  }> {
    // Get basic counts
    const [clientCount] = await db.select({ count: sql<number>`count(*)` }).from(clients);
    const [projectCount] = await db.select({ count: sql<number>`count(*)` }).from(projects);
    
    // Get pipeline value (sum of estimated values for non-complete projects)
    const [pipelineResult] = await db
      .select({ 
        total: sql<string>`coalesce(sum(cast(estimated_value as decimal)), 0)` 
      })
      .from(projects)
      .where(sql`status != 'complete'`);
    
    // Get win rate (awarded projects / total projects with status decision)
    const [awardedCount] = await db
      .select({ count: sql<number>`count(*)` })
      .from(projects)
      .where(eq(projects.status, 'awarded'));
    
    const [totalDecisionCount] = await db
      .select({ count: sql<number>`count(*)` })
      .from(projects)
      .where(sql`status IN ('awarded', 'complete')`);

    // ROI Analytics - Get completed projects and gift interactions
    const completedProjects = await db
      .select()
      .from(projects)
      .where(eq(projects.status, 'complete'));

    const giftInteractions = await db
      .select()
      .from(communications)
      .where(eq(communications.type, 'gift_interaction'));

    // Calculate ROI metrics
    const totalRevenueGenerated = completedProjects.reduce((sum, p) => 
      sum + parseFloat(p.estimatedValue || "0"), 0);
    const totalGiftInvestment = giftInteractions.reduce((sum, g) => 
      sum + parseFloat(g.expense || "0"), 0);
    
    // Industry standard assumptions for commercial flooring
    const grossMargin = totalRevenueGenerated * 0.15; // 15% gross margin
    const avgCommissionRate = 3; // 3% commission rate
    const totalCommissionsEarned = totalRevenueGenerated * 0.03;
    
    // ROI percentage calculation
    const roiPercentage = totalGiftInvestment > 0 ? 
      ((totalRevenueGenerated - totalGiftInvestment) / totalGiftInvestment * 100) : 0;
    
    // Average payback period in months
    const avgPaybackPeriod = completedProjects.length > 0 ? 
      completedProjects.reduce((sum, p) => {
        if (!p.startDate || !p.endDate) return sum + 3; // default 3 months
        const months = Math.max(1, Math.ceil(
          (new Date(p.endDate).getTime() - new Date(p.startDate).getTime()) / 
          (1000 * 60 * 60 * 24 * 30)
        ));
        return sum + months;
      }, 0) / completedProjects.length : 0;

    // Cumulative spend vs revenue data (last 12 months)
    const cumulativeData = [];
    const now = new Date();
    let cumulativeSpend = 0;
    let cumulativeRevenue = 0;

    for (let i = 11; i >= 0; i--) {
      const monthDate = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const monthStart = new Date(monthDate.getFullYear(), monthDate.getMonth(), 1);
      const monthEnd = new Date(monthDate.getFullYear(), monthDate.getMonth() + 1, 0, 23, 59, 59);
      
      // Get monthly spend (gift interactions)
      const monthSpend = giftInteractions
        .filter(g => {
          const giftDate = new Date(g.createdAt);
          return giftDate >= monthStart && giftDate <= monthEnd;
        })
        .reduce((sum, g) => sum + parseFloat(g.expense || "0"), 0);
      
      // Get monthly revenue (completed projects)
      const monthRevenue = completedProjects
        .filter(p => {
          if (!p.endDate) return false;
          const endDate = new Date(p.endDate);
          return endDate >= monthStart && endDate <= monthEnd;
        })
        .reduce((sum, p) => sum + parseFloat(p.estimatedValue || "0"), 0);

      cumulativeSpend += monthSpend;
      cumulativeRevenue += monthRevenue;

      cumulativeData.push({
        month: monthDate.toLocaleDateString('en-US', { month: 'short', year: 'numeric' }),
        totalSpend: cumulativeSpend,
        totalRevenue: cumulativeRevenue,
        netProfit: cumulativeRevenue - cumulativeSpend,
      });
    }

    // Upcoming deadlines from projects and reminders
    const upcomingDeadlines = [];
    
    // Project deadlines
    const upcomingProjectDeadlines = await db
      .select()
      .from(projects)
      .where(sql`end_date IS NOT NULL AND end_date > NOW()`)
      .orderBy(projects.endDate)
      .limit(5);

    upcomingProjectDeadlines.forEach(p => {
      if (p.endDate) {
        const daysUntilDeadline = Math.ceil((new Date(p.endDate).getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
        upcomingDeadlines.push({
          id: p.id,
          title: `${p.name} completion`,
          dueDate: p.endDate,
          type: 'project' as const,
          priority: daysUntilDeadline <= 7 ? 'high' : daysUntilDeadline <= 30 ? 'medium' : 'low'
        });
      }
    });

    // Reminder deadlines
    const upcomingReminders = await db
      .select()
      .from(followUpReminders)
      .where(sql`due_date > NOW() AND is_completed = false`)
      .orderBy(followUpReminders.dueDate)
      .limit(5);

    upcomingReminders.forEach(r => {
      const daysUntilDeadline = Math.ceil((new Date(r.dueDate).getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
      upcomingDeadlines.push({
        id: r.id,
        title: r.title,
        dueDate: r.dueDate.toISOString(),
        type: 'reminder' as const,
        priority: r.priority
      });
    });

    // Aging communications analysis
    const allClients = await db.select().from(clients);
    const allCommunications = await db.select().from(communications);

    const agingCommunications = allClients.map(client => {
      const clientComms = allCommunications.filter(c => c.clientId === client.id);
      if (clientComms.length === 0) {
        return {
          clientName: client.name,
          lastContact: 'Never',
          daysSinceContact: Infinity,
          urgency: 'critical' as const
        };
      }

      const lastComm = clientComms.sort((a, b) => 
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())[0];
      const daysSinceContact = Math.floor(
        (now.getTime() - new Date(lastComm.createdAt).getTime()) / (1000 * 60 * 60 * 24));
      
      let urgency: 'low' | 'medium' | 'high' | 'critical';
      if (daysSinceContact > 60) urgency = 'critical';
      else if (daysSinceContact > 30) urgency = 'high';
      else if (daysSinceContact > 14) urgency = 'medium';
      else urgency = 'low';

      return {
        clientName: client.name,
        lastContact: new Date(lastComm.createdAt).toLocaleDateString(),
        daysSinceContact,
        urgency
      };
    })
    .filter(c => c.daysSinceContact > 7)
    .sort((a, b) => b.daysSinceContact - a.daysSinceContact)
    .slice(0, 10);

    // Get clients by category
    const categoryResults = await db
      .select({
        category: clients.category,
        count: sql<number>`count(*)`
      })
      .from(clients)
      .groupBy(clients.category);

    const clientsByCategory: Record<string, number> = {};
    categoryResults.forEach(row => {
      clientsByCategory[row.category] = row.count;
    });

    // Get projects by status
    const statusResults = await db
      .select({
        status: projects.status,
        count: sql<number>`count(*)`
      })
      .from(projects)
      .groupBy(projects.status);

    const projectsByStatus: Record<string, number> = {};
    statusResults.forEach(row => {
      projectsByStatus[row.status] = row.count;
    });

    // Get recent projects
    const recentProjectsResult = await db
      .select()
      .from(projects)
      .leftJoin(clients, eq(projects.clientId, clients.id))
      .orderBy(desc(projects.createdAt))
      .limit(5);

    const recentProjects = recentProjectsResult.map(row => ({
      ...row.projects,
      client: row.clients!
    }));

    return {
      totalClients: clientCount.count,
      activeProjects: projectCount.count,
      pipelineValue: parseFloat(pipelineResult.total) || 0,
      winRate: totalDecisionCount.count > 0 ? (awardedCount.count / totalDecisionCount.count) * 100 : 0,
      clientsByCategory,
      projectsByStatus,
      recentProjects,
      roiMetrics: {
        grossMargin,
        avgCommissionRate,
        totalCommissionsEarned,
        avgPaybackPeriod,
        totalGiftInvestment,
        totalRevenueGenerated,
        roiPercentage,
      },
      cumulativeData,
      upcomingDeadlines: upcomingDeadlines.sort((a, b) => 
        new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime()).slice(0, 10),
      agingCommunications,
    };
  }

  // Client relationship management methods
  async getClientNotes(clientId: string): Promise<ClientNoteWithUser[]> {
    try {
      const notes = await db
        .select()
        .from(clientNotes)
        .innerJoin(users, eq(clientNotes.userId, users.id))
        .where(eq(clientNotes.clientId, clientId))
        .orderBy(desc(clientNotes.createdAt));
      
      return notes.map(row => ({
        ...row.client_notes,
        user: row.users
      }));
    } catch (error) {
      console.error("Error getting client notes:", error);
      return [];
    }
  }

  async createClientNote(note: InsertClientNote): Promise<ClientNote> {
    const [newNote] = await db
      .insert(clientNotes)
      .values(note)
      .returning();
    return newNote;
  }

  async updateClientNote(id: string, note: Partial<InsertClientNote>): Promise<ClientNote | undefined> {
    try {
      const [updatedNote] = await db
        .update(clientNotes)
        .set({
          ...note,
          updatedAt: new Date(),
        })
        .where(eq(clientNotes.id, id))
        .returning();
      return updatedNote;
    } catch (error) {
      console.error("Error updating client note:", error);
      return undefined;
    }
  }

  async deleteClientNote(id: string): Promise<boolean> {
    try {
      const result = await db
        .delete(clientNotes)
        .where(eq(clientNotes.id, id))
        .returning();
      return result.length > 0;
    } catch (error) {
      console.error("Error deleting client note:", error);
      return false;
    }
  }

  async getFollowUpReminders(userId?: string): Promise<FollowUpReminderWithDetails[]> {
    try {
      const baseQuery = db
        .select()
        .from(followUpReminders)
        .innerJoin(clients, eq(followUpReminders.clientId, clients.id))
        .leftJoin(projects, eq(followUpReminders.projectId, projects.id))
        .innerJoin(users, eq(followUpReminders.userId, users.id))
        .orderBy(desc(followUpReminders.dueDate));

      const reminders = userId 
        ? await baseQuery.where(eq(followUpReminders.userId, userId))
        : await baseQuery;
      
      return reminders.map(row => ({
        ...row.follow_up_reminders,
        client: row.clients,
        project: row.projects || undefined,
        user: row.users,
        completedByUser: undefined
      }));
    } catch (error) {
      console.error("Error getting follow-up reminders:", error);
      return [];
    }
  }

  async getUpcomingReminders(userId?: string, days: number = 7): Promise<FollowUpReminderWithDetails[]> {
    try {
      const upcomingDate = new Date();
      upcomingDate.setDate(upcomingDate.getDate() + days);

      const baseQuery = db
        .select()
        .from(followUpReminders)
        .innerJoin(clients, eq(followUpReminders.clientId, clients.id))
        .leftJoin(projects, eq(followUpReminders.projectId, projects.id))
        .innerJoin(users, eq(followUpReminders.userId, users.id))
        .where(
          and(
            eq(followUpReminders.isCompleted, false),
            sql`${followUpReminders.dueDate} <= ${upcomingDate}`,
            userId ? eq(followUpReminders.userId, userId) : sql`1=1`
          )
        )
        .orderBy(followUpReminders.dueDate);

      const reminders = await baseQuery;
      
      return reminders.map(row => ({
        ...row.follow_up_reminders,
        client: row.clients,
        project: row.projects || undefined,
        user: row.users,
        completedByUser: undefined
      }));
    } catch (error) {
      console.error("Error getting upcoming reminders:", error);
      return [];
    }
  }

  async createFollowUpReminder(reminder: InsertFollowUpReminder): Promise<FollowUpReminder> {
    const [newReminder] = await db
      .insert(followUpReminders)
      .values(reminder)
      .returning();
    return newReminder;
  }

  async updateFollowUpReminder(id: string, reminder: Partial<InsertFollowUpReminder>): Promise<FollowUpReminder | undefined> {
    try {
      const [updatedReminder] = await db
        .update(followUpReminders)
        .set({
          ...reminder,
          updatedAt: new Date(),
        })
        .where(eq(followUpReminders.id, id))
        .returning();
      return updatedReminder;
    } catch (error) {
      console.error("Error updating follow-up reminder:", error);
      return undefined;
    }
  }

  async completeFollowUpReminder(id: string, completedBy: string): Promise<FollowUpReminder | undefined> {
    try {
      const [completedReminder] = await db
        .update(followUpReminders)
        .set({
          isCompleted: true,
          completedAt: new Date(),
          completedBy: completedBy,
          updatedAt: new Date(),
        })
        .where(eq(followUpReminders.id, id))
        .returning();
      return completedReminder;
    } catch (error) {
      console.error("Error completing follow-up reminder:", error);
      return undefined;
    }
  }

  async deleteFollowUpReminder(id: string): Promise<boolean> {
    try {
      const result = await db
        .delete(followUpReminders)
        .where(eq(followUpReminders.id, id))
        .returning();
      return result.length > 0;
    } catch (error) {
      console.error("Error deleting follow-up reminder:", error);
      return false;
    }
  }

  async getClientPreferences(clientId: string): Promise<ClientPreferences | undefined> {
    try {
      const [preferences] = await db
        .select()
        .from(clientPreferences)
        .where(eq(clientPreferences.clientId, clientId));
      return preferences;
    } catch (error) {
      console.error("Error getting client preferences:", error);
      return undefined;
    }
  }

  async upsertClientPreferences(preferences: InsertClientPreferences): Promise<ClientPreferences> {
    const [newPreferences] = await db
      .insert(clientPreferences)
      .values(preferences)
      .onConflictDoUpdate({
        target: clientPreferences.clientId,
        set: {
          ...preferences,
          updatedAt: new Date(),
        },
      })
      .returning();
    return newPreferences;
  }

  async getClientWithRelationshipData(clientId: string): Promise<ClientWithRelationshipData | undefined> {
    try {
      // Get client basic info
      const client = await this.getClient(clientId);
      if (!client) return undefined;

      // Get related data in parallel
      const [notes, allReminders, preferences] = await Promise.all([
        this.getClientNotes(clientId),
        this.getFollowUpReminders(),
        this.getClientPreferences(clientId)
      ]);

      const reminders = allReminders.filter(r => r.clientId === clientId);

      return {
        ...client,
        notes,
        reminders,
        preferences
      };
    } catch (error) {
      console.error("Error getting client with relationship data:", error);
      return undefined;
    }
  }

  async getDocumentVersions(documentId: string): Promise<DocumentVersion[]> {
    // For now, return mock versions since we're focusing on the UI implementation
    // In a real app, this would query the documentVersions table
    return [
      {
        id: "version-1",
        documentId,
        version: 1,
        fileName: "document-v1.pdf",
        fileSize: 2048000,
        downloadUrl: "/api/documents/download/version-1",
        uploadedAt: new Date().toISOString(),
        uploadedBy: "demo-user",
        changes: "Initial version",
        createdAt: new Date().toISOString(),
      }
    ];
  }
}

// Initialize with sample data for demonstration
async function initializeSampleData() {
  try {
    // Check if we already have data
    const existingClients = await db.select().from(clients).limit(1);
    if (existingClients.length > 0) return;

    // Sample clients
    await db.insert(clients).values([
      {
        name: "Premier Construction Group",
        category: "general_contractor",
        email: "contact@premierconst.com",
        phone: "(555) 123-4567",
        address: "123 Construction Ave, Business City, ST 12345",
        contactPerson: "Mike Johnson",
        notes: "Large commercial contractor, specializes in office buildings"
      },
      {
        name: "Metro Property Management",
        category: "property_manager",
        email: "info@metroprop.com",
        phone: "(555) 987-6543", 
        address: "456 Property Lane, Metro City, ST 67890",
        contactPerson: "Sarah Williams",
        notes: "Manages 50+ commercial properties, regular maintenance needs"
      },
      {
        name: "ABC Manufacturing Inc",
        category: "end_user",
        email: "facilities@abcmfg.com",
        phone: "(555) 456-7890",
        address: "789 Industrial Blvd, Factory Town, ST 13579",
        contactPerson: "David Brown",
        notes: "Manufacturing facility, needs durable industrial flooring"
      }
    ]);

    // Get client IDs for projects
    const sampleClients = await db.select().from(clients);
    
    // Sample projects
    await db.insert(projects).values([
      {
        name: "Downtown Office Complex - Lobby Renovation",
        clientId: sampleClients[0].id,
        status: "awarded",
        estimatedValue: "125000",
        description: "Complete lobby flooring renovation with luxury vinyl tile and carpet inlays",
        startDate: new Date("2024-03-15"),
        endDate: new Date("2024-04-30")
      },
      {
        name: "Retail Space Flooring - Building A",
        clientId: sampleClients[1].id,
        status: "proposal",
        estimatedValue: "85000", 
        description: "Commercial flooring for 3 retail units including polished concrete and epoxy coating",
        startDate: new Date("2024-04-01"),
        endDate: new Date("2024-05-15")
      },
      {
        name: "Factory Floor Resurfacing",
        clientId: sampleClients[2].id,
        status: "lead",
        estimatedValue: "180000",
        description: "Heavy-duty industrial flooring for manufacturing area, chemical resistant coating"
      }
    ]);

    // Get project IDs for communications
    const sampleProjects = await db.select().from(projects);

    // Sample communications
    await db.insert(communications).values([
      {
        clientId: sampleClients[0].id,
        projectId: sampleProjects[0].id,
        type: "meeting",
        subject: "Project kickoff meeting",
        content: "Met with Mike to discuss project timeline and material specifications. All permits approved."
      },
      {
        clientId: sampleClients[1].id,
        projectId: sampleProjects[1].id,
        type: "email",
        subject: "Proposal submitted",
        content: "Sent detailed proposal with material samples. Sarah requested pricing for upgraded options."
      },
      {
        clientId: sampleClients[2].id,
        projectId: null,
        type: "call",
        subject: "Initial consultation call",
        content: "Discussed factory requirements and scheduled site visit for next week. David interested in anti-slip coating options."
      }
    ]);

    console.log("Sample data initialized successfully");
  } catch (error) {
    console.error("Error initializing sample data:", error);
  }
}

// Initialize sample data on startup
initializeSampleData();

export const storage = new DatabaseStorage();
