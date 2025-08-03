import { type Client, type InsertClient, type Project, type InsertProject, type Communication, type InsertCommunication, type ProjectWithClient, type CommunicationWithClient } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // Client operations
  getClients(): Promise<Client[]>;
  getClient(id: string): Promise<Client | undefined>;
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

export class MemStorage implements IStorage {
  private clients: Map<string, Client>;
  private projects: Map<string, Project>;
  private communications: Map<string, Communication>;

  constructor() {
    this.clients = new Map();
    this.projects = new Map();
    this.communications = new Map();
    
    // Add sample data for demonstration
    this.initializeSampleData();
  }

  private initializeSampleData() {
    // Sample clients
    const client1: Client = {
      id: "1",
      name: "Premier Construction Group",
      category: "general_contractor",
      email: "contact@premierconst.com",
      phone: "(555) 123-4567",
      address: "123 Construction Ave, Business City, ST 12345",
      contactPerson: "Mike Johnson",
      notes: "Large commercial contractor, specializes in office buildings",
      createdAt: new Date("2024-01-15")
    };

    const client2: Client = {
      id: "2", 
      name: "Metro Property Management",
      category: "property_manager",
      email: "info@metroprop.com",
      phone: "(555) 987-6543",
      address: "456 Property Lane, Metro City, ST 67890",
      contactPerson: "Sarah Williams",
      notes: "Manages 50+ commercial properties, regular maintenance needs",
      createdAt: new Date("2024-01-20")
    };

    const client3: Client = {
      id: "3",
      name: "ABC Manufacturing Inc",
      category: "end_user",
      email: "facilities@abcmfg.com", 
      phone: "(555) 456-7890",
      address: "789 Industrial Blvd, Factory Town, ST 13579",
      contactPerson: "David Brown",
      notes: "Manufacturing facility, needs durable industrial flooring",
      createdAt: new Date("2024-02-01")
    };

    this.clients.set("1", client1);
    this.clients.set("2", client2);
    this.clients.set("3", client3);

    // Sample projects
    const project1: Project = {
      id: "1",
      name: "Downtown Office Complex - Lobby Renovation",
      clientId: "1",
      status: "awarded",
      estimatedValue: "125000",
      description: "Complete lobby flooring renovation with luxury vinyl tile and carpet inlays",
      startDate: new Date("2024-03-15"),
      endDate: new Date("2024-04-30"),
      createdAt: new Date("2024-02-01")
    };

    const project2: Project = {
      id: "2",
      name: "Retail Space Flooring - Building A",
      clientId: "2",
      status: "proposal",
      estimatedValue: "85000",
      description: "Commercial flooring for 3 retail units including polished concrete and epoxy coating",
      startDate: new Date("2024-04-01"),
      endDate: new Date("2024-05-15"),
      createdAt: new Date("2024-02-10")
    };

    const project3: Project = {
      id: "3",
      name: "Factory Floor Resurfacing",
      clientId: "3", 
      status: "lead",
      estimatedValue: "180000",
      description: "Heavy-duty industrial flooring for manufacturing area, chemical resistant coating",
      startDate: null,
      endDate: null,
      createdAt: new Date("2024-02-15")
    };

    this.projects.set("1", project1);
    this.projects.set("2", project2);
    this.projects.set("3", project3);

    // Sample communications
    const comm1: Communication = {
      id: "1",
      clientId: "1",
      projectId: "1",
      type: "meeting",
      subject: "Project kickoff meeting",
      content: "Met with Mike to discuss project timeline and material specifications. All permits approved.",
      createdAt: new Date("2024-02-05")
    };

    const comm2: Communication = {
      id: "2",
      clientId: "2", 
      projectId: "2",
      type: "email",
      subject: "Proposal submitted",
      content: "Sent detailed proposal with material samples. Sarah requested pricing for upgraded options.",
      createdAt: new Date("2024-02-12")
    };

    const comm3: Communication = {
      id: "3",
      clientId: "3",
      projectId: null,
      type: "call",
      subject: "Initial consultation call",
      content: "Discussed factory requirements and scheduled site visit for next week. David interested in anti-slip coating options.",
      createdAt: new Date("2024-02-18")
    };

    this.communications.set("1", comm1);
    this.communications.set("2", comm2);
    this.communications.set("3", comm3);
  }

  // Client operations
  async getClients(): Promise<Client[]> {
    return Array.from(this.clients.values());
  }

  async getClient(id: string): Promise<Client | undefined> {
    return this.clients.get(id);
  }

  async createClient(insertClient: InsertClient): Promise<Client> {
    const id = randomUUID();
    const client: Client = { 
      ...insertClient, 
      id,
      createdAt: new Date()
    };
    this.clients.set(id, client);
    return client;
  }

  async updateClient(id: string, updates: Partial<InsertClient>): Promise<Client | undefined> {
    const existing = this.clients.get(id);
    if (!existing) return undefined;
    
    const updated = { ...existing, ...updates };
    this.clients.set(id, updated);
    return updated;
  }

  async deleteClient(id: string): Promise<boolean> {
    return this.clients.delete(id);
  }

  async searchClients(query: string): Promise<Client[]> {
    const lowerQuery = query.toLowerCase();
    return Array.from(this.clients.values()).filter(client =>
      client.name.toLowerCase().includes(lowerQuery) ||
      client.contactPerson?.toLowerCase().includes(lowerQuery) ||
      client.email?.toLowerCase().includes(lowerQuery)
    );
  }

  async getClientsByCategory(category: string): Promise<Client[]> {
    return Array.from(this.clients.values()).filter(client => client.category === category);
  }

  // Project operations
  async getProjects(): Promise<ProjectWithClient[]> {
    const projects = Array.from(this.projects.values());
    return projects.map(project => ({
      ...project,
      client: this.clients.get(project.clientId)!
    })).filter(p => p.client);
  }

  async getProject(id: string): Promise<ProjectWithClient | undefined> {
    const project = this.projects.get(id);
    if (!project) return undefined;
    
    const client = this.clients.get(project.clientId);
    if (!client) return undefined;
    
    return { ...project, client };
  }

  async getProjectsByClient(clientId: string): Promise<Project[]> {
    return Array.from(this.projects.values()).filter(project => project.clientId === clientId);
  }

  async createProject(insertProject: InsertProject): Promise<Project> {
    const id = randomUUID();
    const project: Project = { 
      ...insertProject, 
      id,
      createdAt: new Date()
    };
    this.projects.set(id, project);
    return project;
  }

  async updateProject(id: string, updates: Partial<InsertProject>): Promise<Project | undefined> {
    const existing = this.projects.get(id);
    if (!existing) return undefined;
    
    const updated = { ...existing, ...updates };
    this.projects.set(id, updated);
    return updated;
  }

  async deleteProject(id: string): Promise<boolean> {
    return this.projects.delete(id);
  }

  async getProjectsByStatus(status: string): Promise<ProjectWithClient[]> {
    const projects = Array.from(this.projects.values()).filter(p => p.status === status);
    return projects.map(project => ({
      ...project,
      client: this.clients.get(project.clientId)!
    })).filter(p => p.client);
  }

  // Communication operations
  async getCommunications(): Promise<CommunicationWithClient[]> {
    const communications = Array.from(this.communications.values());
    return communications.map(comm => {
      const client = this.clients.get(comm.clientId)!;
      const project = comm.projectId ? this.projects.get(comm.projectId) : undefined;
      return { ...comm, client, project };
    }).filter(c => c.client);
  }

  async getCommunication(id: string): Promise<CommunicationWithClient | undefined> {
    const communication = this.communications.get(id);
    if (!communication) return undefined;
    
    const client = this.clients.get(communication.clientId);
    if (!client) return undefined;
    
    const project = communication.projectId ? this.projects.get(communication.projectId) : undefined;
    return { ...communication, client, project };
  }

  async getCommunicationsByClient(clientId: string): Promise<CommunicationWithClient[]> {
    const communications = Array.from(this.communications.values()).filter(c => c.clientId === clientId);
    return communications.map(comm => {
      const client = this.clients.get(comm.clientId)!;
      const project = comm.projectId ? this.projects.get(comm.projectId) : undefined;
      return { ...comm, client, project };
    });
  }

  async getCommunicationsByProject(projectId: string): Promise<CommunicationWithClient[]> {
    const communications = Array.from(this.communications.values()).filter(c => c.projectId === projectId);
    return communications.map(comm => {
      const client = this.clients.get(comm.clientId)!;
      const project = this.projects.get(comm.projectId!)!;
      return { ...comm, client, project };
    });
  }

  async createCommunication(insertCommunication: InsertCommunication): Promise<Communication> {
    const id = randomUUID();
    const communication: Communication = { 
      ...insertCommunication, 
      id,
      createdAt: new Date()
    };
    this.communications.set(id, communication);
    return communication;
  }

  async updateCommunication(id: string, updates: Partial<InsertCommunication>): Promise<Communication | undefined> {
    const existing = this.communications.get(id);
    if (!existing) return undefined;
    
    const updated = { ...existing, ...updates };
    this.communications.set(id, updated);
    return updated;
  }

  async deleteCommunication(id: string): Promise<boolean> {
    return this.communications.delete(id);
  }

  // Dashboard metrics
  async getDashboardMetrics() {
    const clients = Array.from(this.clients.values());
    const projects = Array.from(this.projects.values());
    
    const activeProjects = projects.filter(p => ['lead', 'proposal', 'awarded'].includes(p.status));
    const completedProjects = projects.filter(p => p.status === 'complete');
    const awardedProjects = projects.filter(p => p.status === 'awarded');
    
    const totalValue = projects.reduce((sum, p) => sum + (parseFloat(p.estimatedValue || '0')), 0);
    const winRate = projects.length > 0 ? (awardedProjects.length + completedProjects.length) / projects.length * 100 : 0;
    
    const clientsByCategory = clients.reduce((acc, client) => {
      acc[client.category] = (acc[client.category] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);
    
    const projectsByStatus = projects.reduce((acc, project) => {
      acc[project.status] = (acc[project.status] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);
    
    const recentProjects = (await this.getProjects())
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .slice(0, 5);
    
    return {
      totalClients: clients.length,
      activeProjects: activeProjects.length,
      pipelineValue: totalValue,
      winRate: Math.round(winRate),
      clientsByCategory,
      projectsByStatus,
      recentProjects,
    };
  }
}

export const storage = new MemStorage();
