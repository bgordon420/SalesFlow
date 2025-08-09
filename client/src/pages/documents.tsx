import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Link } from "wouter";
import { 
  Search, 
  Upload, 
  FileText, 
  Calendar, 
  User, 
  Download,
  Trash2,
  Filter,
  X,
  Eye,
  Image,
  ChevronDown,
  ChevronRight,
  FileIcon
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { DocumentUploadForm } from "@/components/DocumentUploadForm";
import { DocumentPreview } from "@/components/DocumentPreview";
import { MobileHeader } from "@/components/mobile/MobileHeader";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { undoManager, type UndoAction } from "@/lib/undoManager";
import { permissionManager, Permission } from "@/lib/permissions";
import { logDocumentAction, AuditAction } from "@/lib/auditLogger";
import type { DocumentWithDetails, Client, Project } from "@shared/schema";
import { format } from "date-fns";

export default function Documents() {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedClientId, setSelectedClientId] = useState("all");
  const [selectedProjectId, setSelectedProjectId] = useState("all");
  const [isUploadOpen, setIsUploadOpen] = useState(false);
  const [expandedDocuments, setExpandedDocuments] = useState<Set<string>>(new Set());
  const [previewDocument, setPreviewDocument] = useState<DocumentWithDetails | null>(null);
  
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Fetch documents based on filters
  const { data: documents = [], isLoading } = useQuery<DocumentWithDetails[]>({
    queryKey: ["/api/documents", { searchTerm, selectedClientId, selectedProjectId }],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (searchTerm && searchTerm !== "") params.append("search", searchTerm);
      if (selectedClientId && selectedClientId !== "all") params.append("clientId", selectedClientId);
      if (selectedProjectId && selectedProjectId !== "all") params.append("projectId", selectedProjectId);
      
      const queryString = params.toString();
      const url = queryString ? `/api/documents?${queryString}` : "/api/documents";
      
      const res = await fetch(url, { credentials: "include" });
      if (!res.ok) throw new Error(`${res.status}: ${res.statusText}`);
      return res.json();
    },
    enabled: true,
  });

  // Fetch clients for filter dropdown
  const { data: clients = [] } = useQuery<Client[]>({
    queryKey: ["/api/clients"],
  });

  // Fetch projects for filter dropdown  
  const { data: projects = [] } = useQuery<Project[]>({
    queryKey: ["/api/projects"],
  });

  // Delete document mutation
  const deleteDocumentMutation = useMutation({
    mutationFn: async (id: string) => {
      await apiRequest(`/api/documents/${id}`, "DELETE");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/documents"] });
      toast({
        title: "Success",
        description: "Document deleted successfully",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to delete document",
        variant: "destructive",
      });
    },
  });

  const handleDeleteDocument = async (document: DocumentWithDetails) => {
    // Check permissions first
    if (!permissionManager.hasPermission(Permission.DELETE_DOCUMENTS)) {
      toast({
        title: "Access Denied",
        description: "You don't have permission to delete documents. Contact your manager.",
        variant: "destructive",
      });
      return;
    }

    try {
      // Log the deletion attempt
      await logDocumentAction(AuditAction.DELETE, document.id, document.name, {
        fileType: document.fileType,
        fileSize: document.fileSize,
        category: document.category,
      });

      // Perform the deletion
      await deleteDocumentMutation.mutateAsync(document.id);
      
      // Register undo action
      const undoAction: UndoAction = {
        type: 'delete',
        entityType: 'document',
        entityId: document.id,
        entityData: document,
        undoEndpoint: '/api/documents',
        undoData: {
          id: document.id,
          name: document.name,
          fileName: document.fileName,
          fileType: document.fileType,
          fileSize: document.fileSize,
          filePath: document.filePath,
          description: document.description,
          category: document.category,
          clientId: document.clientId,
          projectId: document.projectId,
          uploadedBy: document.uploadedBy,
        }
      };
      
      const actionId = undoManager.registerUndo(undoAction);
      
      // Show undo toast
      toast({
        title: "Document deleted",
        description: `${document.name} has been removed`,
        action: (
          <Button
            variant="outline" 
            size="sm"
            onClick={async () => {
              const success = await undoManager.executeUndo(actionId);
              if (success) {
                queryClient.invalidateQueries({ queryKey: ["/api/documents"] });
                toast({
                  title: "Document restored",
                  description: `${document.name} has been restored`,
                });
              } else {
                toast({
                  title: "Undo failed",
                  description: "Could not restore the document",
                  variant: "destructive",
                });
              }
            }}
          >
            Undo
          </Button>
        ),
      });
      
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to delete document",
        variant: "destructive",
      });
    }
  };

  const clearFilters = () => {
    setSearchTerm("");
    setSelectedClientId("all");
    setSelectedProjectId("all");
  };

  const toggleDocumentExpansion = (documentId: string) => {
    const newExpandedDocuments = new Set(expandedDocuments);
    if (newExpandedDocuments.has(documentId)) {
      newExpandedDocuments.delete(documentId);
    } else {
      newExpandedDocuments.add(documentId);
    }
    setExpandedDocuments(newExpandedDocuments);
  };

  const getFileIcon = (fileType: string) => {
    if (fileType.startsWith("image/")) {
      return "🖼️";
    } else if (fileType.includes("pdf")) {
      return "📄";
    } else if (fileType.includes("word") || fileType.includes("document")) {
      return "📝";
    } else if (fileType.includes("excel") || fileType.includes("sheet")) {
      return "📊";
    }
    return "📁";
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return "0 Bytes";
    const k = 1024;
    const sizes = ["Bytes", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
  };

  const filteredDocuments = documents;

  return (
    <div className="space-y-4 md:space-y-6 p-4 md:p-6">
      <MobileHeader title="Documents" showBack={true} />
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4">
        <h1 className="text-2xl md:text-3xl font-bold">Documents</h1>
        
        <Button onClick={() => setIsUploadOpen(true)} className="w-full sm:w-auto">
          <Upload className="h-4 w-4 mr-2" />
          Upload Document
        </Button>
        
        <DocumentUploadForm 
          open={isUploadOpen} 
          onOpenChange={setIsUploadOpen} 
        />
      </div>

      {/* Search and Filters */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Filter className="h-5 w-5" />
            Search & Filter Documents
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {/* Search Bar */}
            <div>
              <Label className="text-sm font-medium mb-2 block">Search Documents</Label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                <Input
                  placeholder="Search by document name..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            
            {/* Filters Row */}
            <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 sm:items-end">
              <div className="flex-1">
                <Label className="text-sm font-medium mb-2 block">Filter by Client</Label>
                <Select value={selectedClientId} onValueChange={setSelectedClientId}>
                  <SelectTrigger>
                    <SelectValue placeholder="All clients" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All clients</SelectItem>
                    {clients.map((client) => (
                      <SelectItem key={client.id} value={client.id}>
                        {client.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="flex-1">
                <Label className="text-sm font-medium mb-2 block">Filter by Project</Label>
                <Select value={selectedProjectId} onValueChange={setSelectedProjectId}>
                  <SelectTrigger>
                    <SelectValue placeholder="All projects" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All projects</SelectItem>
                    {projects.map((project) => (
                      <SelectItem key={project.id} value={project.id}>
                        {project.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="flex sm:items-end">
                <Button 
                  variant="outline" 
                  onClick={clearFilters}
                  className="w-full sm:w-auto whitespace-nowrap"
                >
                  <X className="h-4 w-4 mr-2" />
                  Clear
                </Button>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Documents Grid */}
      {isLoading ? (
        <Card>
          <CardContent className="p-8">
            <div className="text-center">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900 mx-auto"></div>
              <p className="mt-2 text-muted-foreground">Loading documents...</p>
            </div>
          </CardContent>
        </Card>
      ) : filteredDocuments.length === 0 ? (
        <Card>
          <CardContent className="p-8">
            <div className="text-center">
              <FileText className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium mb-2">No documents found</h3>
              <p className="text-muted-foreground mb-4">
                {searchTerm || selectedClientId || selectedProjectId
                  ? "Try adjusting your search criteria"
                  : "Upload your first document to get started"}
              </p>
              <Button onClick={() => setIsUploadOpen(true)}>
                <Upload className="h-4 w-4 mr-2" />
                Upload Document
              </Button>
            </div>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {filteredDocuments.map((document) => {
            const isExpanded = expandedDocuments.has(document.id);
            return (
              <Card key={document.id} className="hover:shadow-md transition-shadow">
                <CardHeader className="pb-3 cursor-pointer" onClick={() => toggleDocumentExpansion(document.id)}>
                  <div className="flex justify-between items-start">
                    <div className="flex items-center gap-3">
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-8 w-8 p-0"
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleDocumentExpansion(document.id);
                        }}
                      >
                        {isExpanded ? (
                          <ChevronDown className="h-4 w-4" />
                        ) : (
                          <ChevronRight className="h-4 w-4" />
                        )}
                      </Button>
                      <span className="text-2xl">{getFileIcon(document.fileType || "application/octet-stream")}</span>
                      <div className="flex-1 min-w-0">
                        <CardTitle className="text-base truncate">{document.name}</CardTitle>
                        <CardDescription className="text-sm">
                          {formatFileSize(document.fileSize || 0)} • {document.category}
                        </CardDescription>
                        {/* Show truncated description in collapsed view */}
                        {document.description && !isExpanded && (
                          <p className="text-sm text-muted-foreground mt-1 truncate">
                            {document.description}
                          </p>
                        )}
                      </div>
                    </div>
                    <div className="flex gap-1" onClick={(e) => e.stopPropagation()}>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setPreviewDocument(document)}
                      >
                        <Eye className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => {
                          if (document.filePath) {
                            const link = window.document.createElement('a');
                            link.href = document.filePath;
                            link.download = document.fileName || document.name;
                            link.click();
                          } else {
                            toast({
                              title: "Error",
                              description: "Document file path not available",
                              variant: "destructive",
                            });
                          }
                        }}
                      >
                        <Download className="h-4 w-4" />
                      </Button>
                      {permissionManager.hasPermission(Permission.DELETE_DOCUMENTS) && (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleDeleteDocument(document)}
                          disabled={deleteDocumentMutation.isPending}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      )}
                    </div>
                  </div>
                </CardHeader>
                
                {isExpanded && (
                  <CardContent className="pt-0 border-t">
                    <div className="space-y-4">
                      {document.description && (
                        <div>
                          <h4 className="font-semibold text-sm text-gray-700 mb-2">Description:</h4>
                          <p className="text-sm text-gray-900 whitespace-pre-wrap">{document.description}</p>
                        </div>
                      )}

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                        <div>
                          <span className="font-medium text-gray-600">File Name:</span>
                          <p className="mt-1 break-words">{document.fileName || document.name}</p>
                        </div>

                        <div>
                          <span className="font-medium text-gray-600">File Type:</span>
                          <p className="mt-1">{document.fileType || 'Unknown'}</p>
                        </div>

                        <div>
                          <span className="font-medium text-gray-600">File Size:</span>
                          <p className="mt-1">{formatFileSize(document.fileSize || 0)}</p>
                        </div>

                        <div>
                          <span className="font-medium text-gray-600">Category:</span>
                          <p className="mt-1">
                            <Badge variant="secondary" className="text-xs">
                              {document.category}
                            </Badge>
                          </p>
                        </div>

                        {document.client && (
                          <div>
                            <span className="font-medium text-gray-600">Client:</span>
                            <p className="mt-1">
                              <Link href={`/clients/${document.client.id}`}>
                                <span className="text-blue-600 hover:underline">
                                  {document.client.name}
                                </span>
                              </Link>
                            </p>
                          </div>
                        )}
                        
                        {document.project && (
                          <div>
                            <span className="font-medium text-gray-600">Project:</span>
                            <p className="mt-1">
                              <Link href={`/projects/${document.project.id}`}>
                                <span className="text-blue-600 hover:underline">
                                  {document.project.name}
                                </span>
                              </Link>
                            </p>
                          </div>
                        )}

                        <div>
                          <span className="font-medium text-gray-600">Uploaded By:</span>
                          <p className="mt-1 flex items-center gap-1">
                            <User className="h-3 w-3" />
                            {document.uploadedByUser.firstName} {document.uploadedByUser.lastName}
                          </p>
                        </div>

                        <div>
                          <span className="font-medium text-gray-600">Upload Date:</span>
                          <p className="mt-1 flex items-center gap-1">
                            <Calendar className="h-3 w-3" />
                            {format(new Date(document.createdAt), "MMM dd, yyyy 'at' h:mm a")}
                          </p>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                )}
              </Card>
            );
          })}
        </div>
      )}

      {/* Document Preview Modal */}
      <DocumentPreview
        isOpen={!!previewDocument}
        onClose={() => setPreviewDocument(null)}
        document={previewDocument ? {
          id: previewDocument.id,
          name: previewDocument.name,
          fileName: previewDocument.fileName,
          fileType: previewDocument.fileType,
          fileSize: previewDocument.fileSize,
          description: previewDocument.description,
          projectId: previewDocument.projectId,
          clientId: previewDocument.clientId,
          uploadedAt: previewDocument.createdAt,
          uploadedBy: previewDocument.uploadedBy,
          downloadUrl: `/api/documents/download/${previewDocument.id}`,
          previewUrl: previewDocument.fileType?.startsWith('image/') ? `/api/documents/download/${previewDocument.id}` : undefined,
        } : null}
      />
    </div>
  );
}