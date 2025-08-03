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
  documents,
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
  Document,
  InsertDocument,
  DocumentWithDetails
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
      recentProjects
    };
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
