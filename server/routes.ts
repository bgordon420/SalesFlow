import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { 
  insertClientSchema, 
  insertProjectSchema, 
  insertCommunicationSchema,
  insertProjectConversationSchema,
  insertProjectTeamMemberSchema
} from "@shared/schema";
import { z } from "zod";
import { setupAuth, isAuthenticated } from "./replitAuth";

export async function registerRoutes(app: Express): Promise<Server> {
  // Auth middleware
  await setupAuth(app);

  // Auth routes
  app.get('/api/auth/user', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      res.json(user);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });
  // Client routes
  app.get("/api/clients", async (req, res) => {
    try {
      const { category, search } = req.query;
      
      let clients;
      if (search) {
        clients = await storage.searchClients(search as string);
      } else if (category) {
        clients = await storage.getClientsByCategory(category as string);
      } else {
        clients = await storage.getClients();
      }
      
      res.json(clients);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch clients" });
    }
  });

  app.get("/api/clients/:id", async (req, res) => {
    try {
      const client = await storage.getClient(req.params.id);
      if (!client) {
        return res.status(404).json({ message: "Client not found" });
      }
      res.json(client);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch client" });
    }
  });

  app.post("/api/clients", async (req, res) => {
    try {
      const validatedData = insertClientSchema.parse(req.body);
      const client = await storage.createClient(validatedData);
      res.status(201).json(client);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid client data", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to create client" });
    }
  });

  app.put("/api/clients/:id", async (req, res) => {
    try {
      const validatedData = insertClientSchema.partial().parse(req.body);
      const client = await storage.updateClient(req.params.id, validatedData);
      if (!client) {
        return res.status(404).json({ message: "Client not found" });
      }
      res.json(client);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid client data", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to update client" });
    }
  });

  app.delete("/api/clients/:id", async (req, res) => {
    try {
      const deleted = await storage.deleteClient(req.params.id);
      if (!deleted) {
        return res.status(404).json({ message: "Client not found" });
      }
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ message: "Failed to delete client" });
    }
  });

  // Project routes
  app.get("/api/projects", async (req, res) => {
    try {
      const { status, clientId } = req.query;
      
      let projects;
      if (clientId) {
        projects = await storage.getProjectsByClient(clientId as string);
      } else if (status) {
        projects = await storage.getProjectsByStatus(status as string);
      } else {
        projects = await storage.getProjects();
      }
      
      res.json(projects);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch projects" });
    }
  });

  app.get("/api/projects/:id", async (req, res) => {
    try {
      const project = await storage.getProject(req.params.id);
      if (!project) {
        return res.status(404).json({ message: "Project not found" });
      }
      res.json(project);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch project" });
    }
  });

  app.post("/api/projects", async (req, res) => {
    try {
      const validatedData = insertProjectSchema.parse(req.body);
      const project = await storage.createProject(validatedData);
      res.status(201).json(project);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid project data", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to create project" });
    }
  });

  app.put("/api/projects/:id", async (req, res) => {
    try {
      const validatedData = insertProjectSchema.partial().parse(req.body);
      const project = await storage.updateProject(req.params.id, validatedData);
      if (!project) {
        return res.status(404).json({ message: "Project not found" });
      }
      res.json(project);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid project data", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to update project" });
    }
  });

  app.delete("/api/projects/:id", async (req, res) => {
    try {
      const deleted = await storage.deleteProject(req.params.id);
      if (!deleted) {
        return res.status(404).json({ message: "Project not found" });
      }
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ message: "Failed to delete project" });
    }
  });

  // Communication routes
  app.get("/api/communications", async (req, res) => {
    try {
      const { clientId, projectId } = req.query;
      
      let communications;
      if (clientId) {
        communications = await storage.getCommunicationsByClient(clientId as string);
      } else if (projectId) {
        communications = await storage.getCommunicationsByProject(projectId as string);
      } else {
        communications = await storage.getCommunications();
      }
      
      res.json(communications);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch communications" });
    }
  });

  app.post("/api/communications", async (req, res) => {
    try {
      const validatedData = insertCommunicationSchema.parse(req.body);
      const communication = await storage.createCommunication(validatedData);
      res.status(201).json(communication);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid communication data", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to create communication" });
    }
  });

  // Dashboard metrics
  app.get("/api/dashboard/metrics", async (req, res) => {
    try {
      const metrics = await storage.getDashboardMetrics();
      res.json(metrics);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch dashboard metrics" });
    }
  });

  // Export routes
  app.get("/api/export/clients", async (req, res) => {
    try {
      const clients = await storage.getClients();
      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', 'attachment; filename="clients.csv"');
      
      const headers = ['Name', 'Category', 'Email', 'Phone', 'Contact Person', 'Address'];
      const csv = [
        headers.join(','),
        ...clients.map(client => [
          client.name,
          client.category,
          client.email || '',
          client.phone || '',
          client.contactPerson || '',
          client.address || ''
        ].map(field => `"${field}"`).join(','))
      ].join('\n');
      
      res.send(csv);
    } catch (error) {
      res.status(500).json({ message: "Failed to export clients" });
    }
  });

  app.get("/api/export/projects", async (req, res) => {
    try {
      const projects = await storage.getProjects();
      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', 'attachment; filename="projects.csv"');
      
      const headers = ['Name', 'Client', 'Status', 'Estimated Value', 'Description', 'Start Date', 'End Date'];
      const csv = [
        headers.join(','),
        ...projects.map(project => [
          project.name,
          project.client.name,
          project.status,
          project.estimatedValue || '',
          project.description || '',
          project.startDate?.toISOString().split('T')[0] || '',
          project.endDate?.toISOString().split('T')[0] || ''
        ].map(field => `"${field}"`).join(','))
      ].join('\n');
      
      res.send(csv);
    } catch (error) {
      res.status(500).json({ message: "Failed to export projects" });
    }
  });

  // Project collaboration routes
  app.get("/api/projects/:id/conversations", isAuthenticated, async (req, res) => {
    try {
      const conversations = await storage.getProjectConversations(req.params.id);
      res.json(conversations);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch project conversations" });
    }
  });

  app.post("/api/projects/:id/conversations", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const validatedData = insertProjectConversationSchema.parse({
        ...req.body,
        projectId: req.params.id,
        userId: userId
      });
      const conversation = await storage.createProjectConversation(validatedData);
      res.status(201).json(conversation);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid conversation data", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to create conversation" });
    }
  });

  app.get("/api/projects/:id/team", isAuthenticated, async (req, res) => {
    try {
      const teamMembers = await storage.getProjectTeamMembers(req.params.id);
      res.json(teamMembers);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch project team members" });
    }
  });

  app.post("/api/projects/:id/team", isAuthenticated, async (req: any, res) => {
    try {
      const validatedData = insertProjectTeamMemberSchema.parse({
        ...req.body,
        projectId: req.params.id
      });
      const teamMember = await storage.addProjectTeamMember(validatedData);
      res.status(201).json(teamMember);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid team member data", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to add team member" });
    }
  });

  app.delete("/api/projects/:id/team/:userId", isAuthenticated, async (req, res) => {
    try {
      const removed = await storage.removeProjectTeamMember(req.params.id, req.params.userId);
      if (!removed) {
        return res.status(404).json({ message: "Team member not found" });
      }
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ message: "Failed to remove team member" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
