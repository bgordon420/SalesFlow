import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { 
  insertClientSchema, 
  insertProjectSchema, 
  insertCommunicationSchema,
  insertProjectConversationSchema,
  insertProjectTeamMemberSchema,
  insertFolderSchema,
  insertDocumentSchema,
  insertClientNoteSchema,
  insertFollowUpReminderSchema,
  insertClientPreferencesSchema
} from "@shared/schema";
import { z } from "zod";
import { setupAuth, isAuthenticated } from "./replitAuth";
import { ObjectStorageService, ObjectNotFoundError } from "./objectStorage";

export async function registerRoutes(app: Express): Promise<Server> {
  // Auth middleware
  await setupAuth(app);

  // Auth routes - disabled for demo purposes
  app.get('/api/auth/user', async (req: any, res) => {
    // Return demo user for development/demo purposes
    res.json({
      id: "demo-user",
      email: "demo@floorpro.com", 
      firstName: "Demo",
      lastName: "User",
      profileImageUrl: null
    });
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

  app.patch("/api/projects/:id", async (req, res) => {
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

  // Object storage routes for file uploads  
  app.post("/api/objects/upload", async (req, res) => {
    try {
      const objectStorageService = new ObjectStorageService();
      const uploadURL = await objectStorageService.getObjectEntityUploadURL();
      res.json({ uploadURL });
    } catch (error) {
      console.error("Error generating upload URL:", error);
      res.status(500).json({ message: "Failed to generate upload URL" });
    }
  });

  // Documents routes
  app.get("/api/documents", async (req, res) => {
    try {
      const { projectId, clientId } = req.query;
      let documents;
      
      if (projectId) {
        documents = await storage.getDocumentsByProject(projectId as string);
      } else if (clientId) {
        documents = await storage.getDocumentsByClient(clientId as string);
      } else {
        documents = await storage.getDocuments();
      }
      
      res.json(documents);
    } catch (error) {
      console.error("Error fetching documents:", error);
      res.status(500).json({ message: "Failed to fetch documents" });
    }
  });



  app.delete("/api/documents/:id", async (req, res) => {
    try {
      const deleted = await storage.deleteDocument(req.params.id);
      if (!deleted) {
        return res.status(404).json({ message: "Document not found" });
      }
      res.status(204).send();
    } catch (error) {
      console.error("Error deleting document:", error);
      res.status(500).json({ message: "Failed to delete document" });
    }
  });

  app.post("/api/documents", async (req, res) => {
    try {
      const userId = "demo-user"; // Demo user for now
      
      // Normalize the file path for object storage and set ACL
      let normalizedPath = req.body.filePath;
      
      console.log("Full request body:", req.body);
      console.log("Original file path:", req.body.filePath);
      
      if (req.body.filePath && req.body.filePath.startsWith('https://storage.googleapis.com/')) {
        try {
          const { ObjectStorageService } = await import("./objectStorage");
          const objectStorageService = new ObjectStorageService();
          
          // Normalize the path and set ACL policy
          normalizedPath = await objectStorageService.normalizeObjectEntityPath(req.body.filePath);
          
          // Set ACL policy separately for now
          // TODO: Implement proper ACL setting when needed
          console.log("Normalized path:", normalizedPath);
        } catch (error) {
          console.error("Error setting ACL policy:", error);
          // If ACL fails, still use the original path
          normalizedPath = req.body.filePath;
        }
      }
      
      // Ensure we have a valid file path
      if (!normalizedPath) {
        console.error("No valid file path found");
        return res.status(400).json({ message: "File path is required" });
      }
      
      const validatedData = {
        ...req.body,
        filePath: normalizedPath,
        uploadedBy: userId,
      };
      
      const document = await storage.createDocument(validatedData);
      res.status(201).json(document);
    } catch (error) {
      console.error("Error creating document:", error);
      res.status(500).json({ message: "Failed to create document" });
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

  app.patch("/api/communications/:id", async (req, res) => {
    try {
      const validatedData = insertCommunicationSchema.parse(req.body);
      const communication = await storage.updateCommunication(req.params.id, validatedData);
      res.json(communication);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid communication data", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to update communication" });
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
  app.get("/api/projects/:id/conversations", async (req, res) => {
    try {
      const conversations = await storage.getProjectConversations(req.params.id);
      res.json(conversations);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch project conversations" });
    }
  });

  app.post("/api/projects/:id/conversations", async (req: any, res) => {
    try {
      const userId = "demo-user";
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

  app.get("/api/projects/:id/team", async (req, res) => {
    try {
      const teamMembers = await storage.getProjectTeamMembers(req.params.id);
      res.json(teamMembers);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch project team members" });
    }
  });

  app.post("/api/projects/:id/team", async (req: any, res) => {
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

  app.delete("/api/projects/:id/team/:userId", async (req, res) => {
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

  // Document routes
  app.get("/api/documents", async (req, res) => {
    try {
      const { clientId, projectId, search } = req.query;
      
      let documents;
      if (search && search !== "undefined") {
        documents = await storage.searchDocuments(search as string);
      } else if (clientId && clientId !== "all" && clientId !== "undefined") {
        documents = await storage.getDocumentsByClient(clientId as string);
      } else if (projectId && projectId !== "all" && projectId !== "undefined") {
        documents = await storage.getDocumentsByProject(projectId as string);
      } else {
        documents = await storage.getDocuments();
      }
      
      res.json(documents);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch documents" });
    }
  });

  // Finalize document upload after file is uploaded to object storage - MUST be before :id route
  app.put("/api/documents/finalize-upload", async (req: any, res) => {
    try {
      console.log("Finalize upload called with body:", req.body);
      const userId = "demo-user";
      const { documentUrl, name, description, category, clientId, projectId, folderId, fileName, fileType, fileSize } = req.body;
      
      if (!documentUrl || !name) {
        return res.status(400).json({ message: "Document URL and name are required" });
      }

      const objectStorageService = new ObjectStorageService();
      const objectPath = objectStorageService.normalizeObjectEntityPath(documentUrl);

      const validatedData = insertDocumentSchema.parse({
        name,
        description,
        category,
        fileName: fileName || name,
        folderId: folderId || null,
        clientId: clientId || null,
        projectId: projectId || null,
        filePath: objectPath,
        fileType: fileType || "application/octet-stream",
        fileSize: fileSize || 0,
        uploadedBy: userId,
      });

      const document = await storage.createDocument(validatedData);
      res.status(201).json(document);
    } catch (error) {
      console.error("Error finalizing document upload:", error);
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid document data", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to finalize upload" });
    }
  });

  app.get("/api/documents/:id", async (req, res) => {
    try {
      const document = await storage.getDocument(req.params.id);
      if (!document) {
        return res.status(404).json({ message: "Document not found" });
      }
      res.json(document);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch document" });
    }
  });

  app.post("/api/documents", async (req: any, res) => {
    try {
      const userId = "demo-user";
      const validatedData = insertDocumentSchema.parse({
        ...req.body,
        uploadedBy: userId,
      });
      const document = await storage.createDocument(validatedData);
      res.status(201).json(document);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid document data", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to create document" });
    }
  });

  app.put("/api/documents/:id", async (req, res) => {
    try {
      const validatedData = insertDocumentSchema.partial().parse(req.body);
      const document = await storage.updateDocument(req.params.id, validatedData);
      if (!document) {
        return res.status(404).json({ message: "Document not found" });
      }
      res.json(document);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid document data", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to update document" });
    }
  });

  // Document versions and related information routes
  app.get("/api/documents/:documentId/versions", async (req, res) => {
    try {
      const documentId = req.params.documentId;
      const versions = await storage.getDocumentVersions(documentId);
      res.json(versions);
    } catch (error) {
      console.error("Error fetching document versions:", error);
      res.status(500).json({ message: "Failed to fetch document versions" });
    }
  });

  app.get("/api/documents/:documentId/related", async (req, res) => {
    try {
      const documentId = req.params.documentId;
      const document = await storage.getDocument(documentId);
      if (!document) {
        return res.status(404).json({ message: "Document not found" });
      }

      const relatedInfo: any = {};

      // Get related project if exists
      if (document.projectId) {
        const project = await storage.getProject(document.projectId);
        if (project) {
          relatedInfo.project = project;
          relatedInfo.projectId = project.id;
        }
      }

      // Get related client if exists
      if (document.clientId) {
        const client = await storage.getClient(document.clientId);
        if (client) {
          relatedInfo.client = client;
          relatedInfo.clientId = client.id;
        }
      }

      res.json(relatedInfo);
    } catch (error) {
      console.error("Error fetching document related info:", error);
      res.status(500).json({ message: "Failed to fetch related information" });
    }
  });

  app.delete("/api/documents/:id", async (req, res) => {
    try {
      const success = await storage.deleteDocument(req.params.id);
      if (!success) {
        return res.status(404).json({ message: "Document not found" });
      }
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ message: "Failed to delete document" });
    }
  });

  app.put("/api/documents/:id/move", async (req, res) => {
    try {
      const { id } = req.params;
      const { folderId } = req.body;
      
      await storage.moveDocumentToFolder(id, folderId);
      res.json({ success: true });
    } catch (error) {
      console.error("Error moving document:", error);
      res.status(500).json({ message: "Failed to move document" });
    }
  });

  app.put("/api/documents/:id/share", async (req, res) => {
    try {
      const { id } = req.params;
      const { permissions } = req.body;
      
      // Here you would implement sharing logic for documents
      // For now, we'll just return success
      res.json({ success: true, permissions });
    } catch (error) {
      console.error("Error sharing document:", error);
      res.status(500).json({ message: "Failed to share document" });
    }
  });

  app.put("/api/documents/:id/archive", async (req, res) => {
    try {
      const { id } = req.params;
      
      // Here you would implement archiving logic for documents
      // For now, we'll just return success
      res.json({ success: true });
    } catch (error) {
      console.error("Error archiving document:", error);
      res.status(500).json({ message: "Failed to archive document" });
    }
  });



  // File explorer route - get folders and documents for current location
  app.get("/api/explorer", async (req, res) => {
    try {
      const { folderId, search } = req.query;
      
      // Get folders in current location
      let folders, documents;
      
      if (search && search !== "undefined") {
        // Search across all folders and documents
        folders = await storage.searchFolders(search as string);
        documents = await storage.searchDocuments(search as string);
      } else {
        // Get folders and documents in current folder
        folders = await storage.getFoldersByParent(folderId as string || null);
        documents = await storage.getDocumentsByFolder(folderId as string || null);
      }
      
      res.json({ folders, documents });
    } catch (error) {
      console.error("Error fetching explorer data:", error);
      res.status(500).json({ message: "Failed to fetch explorer data" });
    }
  });

  // Folder routes
  app.post("/api/folders", async (req: any, res) => {
    try {
      const userId = "demo-user";
      const validatedData = insertFolderSchema.parse({
        ...req.body,
        createdBy: userId,
      });
      const folder = await storage.createFolder(validatedData);
      res.status(201).json(folder);
    } catch (error) {
      console.error("Error creating folder:", error);
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid folder data", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to create folder" });
    }
  });

  app.delete("/api/folders/:id", async (req, res) => {
    try {
      const success = await storage.deleteFolder(req.params.id);
      if (!success) {
        return res.status(404).json({ message: "Folder not found" });
      }
      res.json({ message: "Folder deleted successfully" });
    } catch (error) {
      console.error("Error deleting folder:", error);
      res.status(500).json({ message: "Failed to delete folder" });
    }
  });

  app.put("/api/folders/:id/move", async (req, res) => {
    try {
      const { id } = req.params;
      const { folderId } = req.body;
      
      await storage.moveFolderToFolder(id, folderId);
      res.json({ success: true });
    } catch (error) {
      console.error("Error moving folder:", error);
      res.status(500).json({ message: "Failed to move folder" });
    }
  });

  app.put("/api/folders/:id/share", async (req, res) => {
    try {
      const { id } = req.params;
      const { permissions } = req.body;
      
      // Here you would implement sharing logic
      // For now, we'll just return success
      res.json({ success: true, permissions });
    } catch (error) {
      console.error("Error sharing folder:", error);
      res.status(500).json({ message: "Failed to share folder" });
    }
  });

  app.put("/api/folders/:id/archive", async (req, res) => {
    try {
      const { id } = req.params;
      
      // Here you would implement archiving logic
      // For now, we'll just return success
      res.json({ success: true });
    } catch (error) {
      console.error("Error archiving folder:", error);
      res.status(500).json({ message: "Failed to archive folder" });
    }
  });

  // Serve uploaded files from object storage
  app.get("/objects/:objectPath(*)", async (req: any, res) => {
    const userId = "demo-user";
    const objectStorageService = new ObjectStorageService();
    try {
      const objectFile = await objectStorageService.getObjectEntityFile(req.path);
      const canAccess = await objectStorageService.canAccessObjectEntity({
        objectFile,
        userId: userId,
      });
      if (!canAccess) {
        return res.sendStatus(401);
      }
      objectStorageService.downloadObject(objectFile, res);
    } catch (error) {
      console.error("Error checking object access:", error);
      if (error instanceof ObjectNotFoundError) {
        return res.sendStatus(404);
      }
      return res.sendStatus(500);
    }
  });

  // Analytics export endpoint
  app.get("/api/analytics/export", async (req, res) => {
    try {
      const { startDate, endDate } = req.query;
      const start = startDate ? new Date(startDate as string) : new Date(Date.now() - 90 * 24 * 60 * 60 * 1000);
      const end = endDate ? new Date(endDate as string) : new Date();

      // Fetch all data
      const [clients, projects, communications, giftInteractions] = await Promise.all([
        storage.getClients(),
        storage.getProjects(),
        storage.getCommunications(),
        storage.getGiftInteractions()
      ]);

      // Filter data by date range
      const filteredProjects = projects.filter((project: any) => {
        if (!project.startDate) return false;
        const projectDate = new Date(project.startDate);
        return projectDate >= start && projectDate <= end;
      });

      const filteredCommunications = communications.filter((comm: any) => {
        const commDate = new Date(comm.createdAt);
        return commDate >= start && commDate <= end;
      });

      const filteredGiftInteractions = giftInteractions.filter((gi: any) => {
        if (!gi.createdAt) return false;
        const giDate = new Date(gi.createdAt);
        return giDate >= start && giDate <= end;
      });

      // Calculate metrics
      const totalRevenue = filteredProjects.reduce((sum: number, p: any) => sum + parseFloat(p.estimatedValue || '0'), 0);
      const completedProjects = filteredProjects.filter((p: any) => p.status === 'complete').length;
      const averageProjectValue = filteredProjects.length > 0 ? totalRevenue / filteredProjects.length : 0;
      const totalCommissions = totalRevenue * 0.03; // 3% commission rate
      
      // Gift interaction ROI
      const totalGiftSpend = filteredGiftInteractions.reduce((sum: number, gi: any) => sum + parseFloat(gi.expense || '0'), 0);
      const giftInteractionROI = totalGiftSpend > 0 ? ((totalRevenue - totalGiftSpend) / totalGiftSpend) * 100 : 0;
      
      // Average payback period (simplified calculation)
      const averagePaybackPeriod = filteredGiftInteractions.length > 0 ? 
        filteredGiftInteractions.reduce((sum: number, gi: any) => {
          const giDate = new Date(gi.createdAt || Date.now());
          const relatedProjects = filteredProjects.filter((p: any) => p.clientId === gi.clientId);
          if (relatedProjects.length === 0) return sum + 6; // Default 6 months if no projects
          
          const nextProject = relatedProjects.find((p: any) => {
            const projectDate = new Date(p.startDate || Date.now());
            return projectDate > giDate;
          });
          
          if (nextProject && nextProject.startDate) {
            const projectDate = new Date(nextProject.startDate);
            const monthsDiff = (projectDate.getTime() - giDate.getTime()) / (1000 * 60 * 60 * 24 * 30);
            return sum + Math.max(0, monthsDiff);
          }
          return sum + 6; // Default 6 months
        }, 0) / filteredGiftInteractions.length : 0;

      // Client categories
      const clientsByCategory = clients.reduce((acc: Record<string, number>, client: any) => {
        const category = client.category || 'other';
        acc[category] = (acc[category] || 0) + 1;
        return acc;
      }, {} as Record<string, number>);

      // Projects by status
      const projectsByStatus = filteredProjects.reduce((acc: Record<string, number>, project: any) => {
        const status = project.status || 'unknown';
        acc[status] = (acc[status] || 0) + 1;
        return acc;
      }, {} as Record<string, number>);

      // Monthly revenue (last 12 months within the range)
      const monthlyRevenue = [];
      const monthStart = new Date(start);
      monthStart.setDate(1);
      
      while (monthStart <= end) {
        const monthEnd = new Date(monthStart);
        monthEnd.setMonth(monthEnd.getMonth() + 1);
        monthEnd.setDate(0);
        
        const monthProjects = filteredProjects.filter((project: any) => {
          if (!project.startDate) return false;
          const projectDate = new Date(project.startDate);
          return projectDate >= monthStart && projectDate <= monthEnd;
        });
        
        const monthRevenue = monthProjects.reduce((sum: number, p: any) => sum + parseFloat(p.estimatedValue || '0'), 0);
        
        monthlyRevenue.push({
          month: monthStart.toLocaleDateString('en-US', { year: 'numeric', month: 'short' }),
          revenue: monthRevenue
        });
        
        monthStart.setMonth(monthStart.getMonth() + 1);
      }

      // Top clients by project value
      const clientProjectValues = clients.map((client: any) => {
        const clientProjects = filteredProjects.filter((p: any) => p.clientId === client.id);
        const totalValue = clientProjects.reduce((sum: number, p: any) => sum + parseFloat(p.estimatedValue || '0'), 0);
        return {
          name: client.name,
          company: client.contactPerson || client.name, // Use contactPerson as company since company field doesn't exist
          totalValue
        };
      }).filter((client: any) => client.totalValue > 0)
        .sort((a: any, b: any) => b.totalValue - a.totalValue)
        .slice(0, 10);

      // Recent activities (simplified)
      const recentActivities = filteredCommunications
        .sort((a: any, b: any) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
        .slice(0, 10)
        .map((comm: any) => ({
          type: comm.type || 'communication',
          description: `${comm.type || 'Communication'} with ${clients.find((c: any) => c.id === comm.clientId)?.name || 'Unknown'}`,
          date: comm.createdAt
        }));

      const analyticsData = {
        totalClients: clients.length,
        activeProjects: filteredProjects.filter(p => p.status !== 'complete' && p.status !== 'lost').length,
        totalRevenue,
        completedProjects,
        averageProjectValue,
        totalCommissions,
        giftInteractionROI,
        averagePaybackPeriod,
        clientsByCategory,
        projectsByStatus,
        monthlyRevenue,
        topClients: clientProjectValues,
        recentActivities
      };

      res.json(analyticsData);
    } catch (error) {
      console.error("Error generating analytics export data:", error);
      res.status(500).json({ message: "Failed to generate analytics export data" });
    }
  });

  // Global search endpoint
  app.get("/api/search", async (req, res) => {
    try {
      const query = req.query.q as string;
      if (!query || query.trim().length < 2) {
        return res.json([]);
      }

      const searchTerm = query.trim().toLowerCase();
      const results = [];

      // Search clients
      const clients = await storage.getClients();
      const matchingClients = clients.filter(client =>
        client.name.toLowerCase().includes(searchTerm) ||
        client.email?.toLowerCase().includes(searchTerm) ||
        client.contactPerson?.toLowerCase().includes(searchTerm)
      ).slice(0, 5);

      results.push(...matchingClients.map(client => ({
        id: `client-${client.id}`,
        type: 'client',
        title: client.name,
        subtitle: client.contactPerson,
        description: client.email,
        metadata: client.category,
        path: `/clients/${client.id}`,
      })));

      // Search projects
      const projects = await storage.getProjects();
      const matchingProjects = projects.filter(project =>
        project.name.toLowerCase().includes(searchTerm) ||
        project.description?.toLowerCase().includes(searchTerm) ||
        project.client?.name.toLowerCase().includes(searchTerm)
      ).slice(0, 5);

      results.push(...matchingProjects.map(project => ({
        id: `project-${project.id}`,
        type: 'project',
        title: project.name,
        subtitle: project.client?.name,
        description: project.description,
        metadata: project.status,
        path: `/projects/${project.id}`,
      })));

      // Search communications
      const communications = await storage.getCommunications();
      const matchingCommunications = communications.filter(comm =>
        comm.subject?.toLowerCase().includes(searchTerm) ||
        comm.content?.toLowerCase().includes(searchTerm) ||
        comm.client?.name.toLowerCase().includes(searchTerm)
      ).slice(0, 5);

      results.push(...matchingCommunications.map(comm => ({
        id: `comm-${comm.id}`,
        type: 'communication',
        title: comm.subject || 'Untitled Communication',
        subtitle: comm.client?.name,
        description: comm.content?.substring(0, 100) + (comm.content && comm.content.length > 100 ? '...' : ''),
        metadata: comm.type,
        path: `/communications?highlight=${comm.id}`,
      })));

      // Search documents
      const documents = await storage.getDocuments();
      const matchingDocuments = documents.filter(doc =>
        doc.name.toLowerCase().includes(searchTerm) ||
        doc.description?.toLowerCase().includes(searchTerm) ||
        doc.fileName?.toLowerCase().includes(searchTerm)
      ).slice(0, 5);

      results.push(...matchingDocuments.map(doc => ({
        id: `doc-${doc.id}`,
        type: 'document',
        title: doc.name,
        subtitle: doc.fileName,
        description: doc.description,
        metadata: doc.fileType,
        path: `/documents?highlight=${doc.id}`,
      })));

      // Sort results by relevance (exact matches first)
      const sortedResults = results.sort((a, b) => {
        const aExact = a.title.toLowerCase() === searchTerm;
        const bExact = b.title.toLowerCase() === searchTerm;
        if (aExact && !bExact) return -1;
        if (!aExact && bExact) return 1;
        
        const aStarts = a.title.toLowerCase().startsWith(searchTerm);
        const bStarts = b.title.toLowerCase().startsWith(searchTerm);
        if (aStarts && !bStarts) return -1;
        if (!aStarts && bStarts) return 1;
        
        return 0;
      });

      res.json(sortedResults.slice(0, 15)); // Limit to 15 results
    } catch (error) {
      console.error("Error performing search:", error);
      res.status(500).json({ message: "Search failed" });
    }
  });

  // Client relationship management routes
  
  // Client Notes
  app.get("/api/clients/:clientId/notes", async (req, res) => {
    try {
      const notes = await storage.getClientNotes(req.params.clientId);
      res.json(notes);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch client notes" });
    }
  });

  app.post("/api/clients/:clientId/notes", async (req: any, res) => {
    try {
      const userId = "demo-user";
      const validatedData = insertClientNoteSchema.parse({
        ...req.body,
        clientId: req.params.clientId,
        userId: userId,
      });
      const note = await storage.createClientNote(validatedData);
      res.status(201).json(note);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid note data", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to create note" });
    }
  });

  app.put("/api/client-notes/:id", async (req, res) => {
    try {
      const validatedData = insertClientNoteSchema.partial().parse(req.body);
      const note = await storage.updateClientNote(req.params.id, validatedData);
      if (!note) {
        return res.status(404).json({ message: "Note not found" });
      }
      res.json(note);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid note data", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to update note" });
    }
  });

  app.delete("/api/client-notes/:id", async (req, res) => {
    try {
      const success = await storage.deleteClientNote(req.params.id);
      if (!success) {
        return res.status(404).json({ message: "Note not found" });
      }
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ message: "Failed to delete note" });
    }
  });

  // Follow-up Reminders
  app.get("/api/reminders", async (req: any, res) => {
    try {
      const userId = "demo-user";
      const { upcoming } = req.query;
      
      let reminders;
      if (upcoming === 'true') {
        reminders = await storage.getUpcomingReminders(userId);
      } else {
        reminders = await storage.getFollowUpReminders(userId);
      }
      
      res.json(reminders);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch reminders" });
    }
  });

  app.post("/api/reminders", async (req: any, res) => {
    try {
      const userId = "demo-user";
      const validatedData = insertFollowUpReminderSchema.parse({
        ...req.body,
        userId: userId,
      });
      const reminder = await storage.createFollowUpReminder(validatedData);
      res.status(201).json(reminder);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid reminder data", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to create reminder" });
    }
  });

  app.put("/api/reminders/:id", async (req, res) => {
    try {
      const validatedData = insertFollowUpReminderSchema.partial().parse(req.body);
      const reminder = await storage.updateFollowUpReminder(req.params.id, validatedData);
      if (!reminder) {
        return res.status(404).json({ message: "Reminder not found" });
      }
      res.json(reminder);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid reminder data", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to update reminder" });
    }
  });

  app.post("/api/reminders/:id/complete", async (req: any, res) => {
    try {
      const userId = "demo-user";
      const reminder = await storage.completeFollowUpReminder(req.params.id, userId);
      if (!reminder) {
        return res.status(404).json({ message: "Reminder not found" });
      }
      res.json(reminder);
    } catch (error) {
      res.status(500).json({ message: "Failed to complete reminder" });
    }
  });

  app.delete("/api/reminders/:id", async (req, res) => {
    try {
      const success = await storage.deleteFollowUpReminder(req.params.id);
      if (!success) {
        return res.status(404).json({ message: "Reminder not found" });
      }
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ message: "Failed to delete reminder" });
    }
  });

  // Client Preferences
  app.get("/api/clients/:clientId/preferences", async (req, res) => {
    try {
      const preferences = await storage.getClientPreferences(req.params.clientId);
      res.json(preferences || {});
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch client preferences" });
    }
  });

  app.post("/api/clients/:clientId/preferences", async (req, res) => {
    try {
      const validatedData = insertClientPreferencesSchema.parse({
        ...req.body,
        clientId: req.params.clientId,
      });
      const preferences = await storage.upsertClientPreferences(validatedData);
      res.json(preferences);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid preferences data", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to save preferences" });
    }
  });

  // Client relationship data
  app.get("/api/clients/:clientId/relationship-data", async (req, res) => {
    try {
      const clientData = await storage.getClientWithRelationshipData(req.params.clientId);
      if (!clientData) {
        return res.status(404).json({ message: "Client not found" });
      }
      res.json(clientData);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch client relationship data" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
