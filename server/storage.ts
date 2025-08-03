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
