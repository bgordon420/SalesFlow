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
  Image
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
import { MobileHeader } from "@/components/mobile/MobileHeader";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import type { DocumentWithDetails, Client, Project } from "@shared/schema";
import { format } from "date-fns";

export default function Documents() {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedClientId, setSelectedClientId] = useState("all");
  const [selectedProjectId, setSelectedProjectId] = useState("all");
  const [isUploadOpen, setIsUploadOpen] = useState(false);
  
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

  const handleDeleteDocument = (id: string) => {
    if (confirm("Are you sure you want to delete this document?")) {
      deleteDocumentMutation.mutate(id);
    }
  };

  const clearFilters = () => {
    setSearchTerm("");
    setSelectedClientId("all");
    setSelectedProjectId("all");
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
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredDocuments.map((document) => (
            <Card key={document.id} className="hover:shadow-md transition-shadow">
              <CardHeader className="pb-3">
                <div className="flex justify-between items-start">
                  <div className="flex items-center gap-2">
                    <span className="text-2xl">{getFileIcon(document.fileType || "application/octet-stream")}</span>
                    <div className="flex-1 min-w-0">
                      <CardTitle className="text-base truncate">{document.name}</CardTitle>
                      <CardDescription className="text-sm">
                        {formatFileSize(document.fileSize || 0)}
                      </CardDescription>
                    </div>
                  </div>
                  <div className="flex gap-1">
                    {(document.category === 'photo' || document.fileType?.startsWith('image/')) && (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => {
                          if (document.filePath) {
                            window.open(document.filePath, '_blank');
                          } else {
                            toast({
                              title: "Error",
                              description: "Document file path not available",
                              variant: "destructive",
                            });
                          }
                        }}
                      >
                        <Eye className="h-4 w-4" />
                      </Button>
                    )}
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
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleDeleteDocument(document.id)}
                      disabled={deleteDocumentMutation.isPending}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </CardHeader>
              
              <CardContent className="pt-0">
                <div className="space-y-3">
                  <div>
                    <Badge variant="secondary" className="text-xs">
                      {document.category}
                    </Badge>
                  </div>

                  {document.description && (
                    <p className="text-sm text-muted-foreground line-clamp-2">
                      {document.description}
                    </p>
                  )}

                  <div className="space-y-2 text-xs text-muted-foreground">
                    {document.client && (
                      <div className="flex items-center gap-1">
                        <span>Client:</span>
                        <Link href={`/clients/${document.client.id}`}>
                          <span className="text-blue-600 hover:underline">
                            {document.client.name}
                          </span>
                        </Link>
                      </div>
                    )}
                    
                    {document.project && (
                      <div className="flex items-center gap-1">
                        <span>Project:</span>
                        <Link href={`/projects/${document.project.id}`}>
                          <span className="text-blue-600 hover:underline">
                            {document.project.name}
                          </span>
                        </Link>
                      </div>
                    )}

                    <div className="flex items-center gap-2">
                      <User className="h-3 w-3" />
                      <span>{document.uploadedByUser.firstName} {document.uploadedByUser.lastName}</span>
                    </div>

                    <div className="flex items-center gap-2">
                      <Calendar className="h-3 w-3" />
                      <span>{format(new Date(document.createdAt), "MMM dd, yyyy")}</span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}