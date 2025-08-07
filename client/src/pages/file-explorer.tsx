import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { 
  Search, 
  Upload, 
  Folder as FolderIcon,
  FolderPlus,
  FileText, 
  Image,
  File,
  Grid3X3,
  List,
  ArrowLeft,
  MoreHorizontal,
  Download,
  Trash2,
  Edit3,
  Move,
  Share
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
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
import type { DocumentWithDetails, FolderWithDetails, Client, Project } from "@shared/schema";
import { format } from "date-fns";

type ViewMode = "grid" | "list";

export default function FileExplorer() {
  const [searchTerm, setSearchTerm] = useState("");
  const [currentFolderId, setCurrentFolderId] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<ViewMode>("grid");
  const [selectedItems, setSelectedItems] = useState<Set<string>>(new Set());
  const [isUploadOpen, setIsUploadOpen] = useState(false);
  const [isCreateFolderOpen, setIsCreateFolderOpen] = useState(false);
  const [newFolderName, setNewFolderName] = useState("");
  const [newFolderDescription, setNewFolderDescription] = useState("");
  const [newFolderColor, setNewFolderColor] = useState("#3b82f6");
  const [selectedClientId, setSelectedClientId] = useState<string>("");
  const [selectedProjectId, setSelectedProjectId] = useState<string>("");
  
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Breadcrumb navigation
  const [folderPath, setFolderPath] = useState<FolderWithDetails[]>([]);

  // Fetch current folder contents
  const { data: folderContents, isLoading } = useQuery<{
    folders: FolderWithDetails[];
    documents: DocumentWithDetails[];
  }>({
    queryKey: ["/api/explorer", currentFolderId, searchTerm],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (currentFolderId) params.append("folderId", currentFolderId);
      if (searchTerm) params.append("search", searchTerm);
      
      const queryString = params.toString();
      const url = queryString ? `/api/explorer?${queryString}` : "/api/explorer";
      
      const res = await fetch(url, { credentials: "include" });
      if (!res.ok) throw new Error(`${res.status}: ${res.statusText}`);
      return res.json();
    },
  });

  // Fetch clients and projects for folder association
  const { data: clients = [] } = useQuery<Client[]>({
    queryKey: ["/api/clients"],
  });

  const { data: projects = [] } = useQuery<Project[]>({
    queryKey: ["/api/projects"],
  });

  // Create folder mutation
  const createFolderMutation = useMutation({
    mutationFn: async (data: {
      name: string;
      description?: string;
      color: string;
      parentId?: string;
      clientId?: string;
      projectId?: string;
    }) => {
      await apiRequest("POST", "/api/folders", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/explorer"] });
      toast({
        title: "Success",
        description: "Folder created successfully",
      });
      setIsCreateFolderOpen(false);
      setNewFolderName("");
      setNewFolderDescription("");
      setNewFolderColor("#3b82f6");
      setSelectedClientId("");
      setSelectedProjectId("");
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to create folder",
        variant: "destructive",
      });
    },
  });

  const deleteItemMutation = useMutation({
    mutationFn: async ({ id, type }: { id: string; type: "folder" | "document" }) => {
      await apiRequest("DELETE", `/api/${type === "folder" ? "folders" : "documents"}/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/explorer"] });
      toast({
        title: "Success",
        description: "Item deleted successfully",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to delete item",
        variant: "destructive",
      });
    },
  });

  // Navigation functions
  const navigateToFolder = (folderId: string | null, folder?: FolderWithDetails) => {
    setCurrentFolderId(folderId);
    
    if (folderId === null) {
      setFolderPath([]);
    } else if (folder) {
      setFolderPath(prev => [...prev, folder]);
    }
  };

  const navigateUp = () => {
    if (folderPath.length === 0) return;
    
    const newPath = folderPath.slice(0, -1);
    setFolderPath(newPath);
    setCurrentFolderId(newPath.length > 0 ? newPath[newPath.length - 1].id : null);
  };

  const handleCreateFolder = () => {
    if (!newFolderName.trim()) return;

    createFolderMutation.mutate({
      name: newFolderName,
      description: newFolderDescription || undefined,
      color: newFolderColor,
      parentId: currentFolderId || undefined,
      clientId: selectedClientId || undefined,
      projectId: selectedProjectId || undefined,
    });
  };

  const handleDeleteItem = (id: string, type: "folder" | "document") => {
    deleteItemMutation.mutate({ id, type });
  };

  const getFileIcon = (fileType: string) => {
    if (fileType.startsWith("image/")) return Image;
    return FileText;
  };

  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return "0 Bytes";
    const k = 1024;
    const sizes = ["Bytes", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + " " + sizes[i];
  };

  const toggleItemSelection = (id: string) => {
    const newSelection = new Set(selectedItems);
    if (newSelection.has(id)) {
      newSelection.delete(id);
    } else {
      newSelection.add(id);
    }
    setSelectedItems(newSelection);
  };

  return (
    <div className="flex flex-col h-screen">
      <MobileHeader title="File Explorer" />
      
      {/* Toolbar */}
      <div className="border-b bg-white px-4 py-3">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={navigateUp}
              disabled={folderPath.length === 0}
            >
              <ArrowLeft className="h-4 w-4" />
            </Button>
            
            <Button
              variant="outline" 
              size="sm"
              onClick={() => setIsCreateFolderOpen(true)}
            >
              <FolderPlus className="h-4 w-4 mr-2" />
              New Folder
            </Button>
            
            <Button
              variant="outline"
              size="sm"
              onClick={() => setIsUploadOpen(true)}
            >
              <Upload className="h-4 w-4 mr-2" />
              Upload
            </Button>
          </div>

          <div className="flex items-center gap-2">
            <Button
              variant={viewMode === "grid" ? "default" : "outline"}
              size="sm"
              onClick={() => setViewMode("grid")}
            >
              <Grid3X3 className="h-4 w-4" />
            </Button>
            <Button
              variant={viewMode === "list" ? "default" : "outline"}
              size="sm"
              onClick={() => setViewMode("list")}
            >
              <List className="h-4 w-4" />
            </Button>
          </div>
        </div>

        {/* Breadcrumb and Search */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <button 
              onClick={() => navigateToFolder(null)}
              className="hover:text-foreground"
            >
              Documents
            </button>
            {folderPath.map((folder, index) => (
              <span key={folder.id} className="flex items-center gap-2">
                <span>/</span>
                <button
                  onClick={() => {
                    const newPath = folderPath.slice(0, index + 1);
                    setFolderPath(newPath);
                    setCurrentFolderId(folder.id);
                  }}
                  className="hover:text-foreground"
                >
                  {folder.name}
                </button>
              </span>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
              <Input
                placeholder="Search files and folders..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 w-64"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Content Area */}
      <div className="flex-1 overflow-auto p-4">
        {isLoading ? (
          <div className="flex items-center justify-center h-64">
            <div className="text-muted-foreground">Loading...</div>
          </div>
        ) : (
          <div className={viewMode === "grid" ? "grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 xl:grid-cols-8 gap-4" : "space-y-1"}>
            {/* Folders */}
            {folderContents?.folders?.map((folder) => (
              viewMode === "grid" ? (
                <Card 
                  key={folder.id}
                  className={`p-3 cursor-pointer hover:shadow-md transition-shadow ${selectedItems.has(folder.id) ? 'ring-2 ring-blue-500' : ''}`}
                  onClick={() => navigateToFolder(folder.id, folder)}
                >
                  <div className="flex flex-col items-center text-center">
                    <FolderIcon 
                      className="h-12 w-12 mb-2" 
                      style={{ color: folder.color || "#3b82f6" }}
                    />
                    <h3 className="font-medium text-sm truncate w-full" title={folder.name}>
                      {folder.name}
                    </h3>
                    {folder.description && (
                      <p className="text-xs text-muted-foreground truncate w-full mt-1" title={folder.description}>
                        {folder.description}
                      </p>
                    )}
                  </div>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild onClick={(e) => e.stopPropagation()}>
                      <Button variant="ghost" size="sm" className="absolute top-2 right-2">
                        <MoreHorizontal className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent>
                      <DropdownMenuItem>
                        <Edit3 className="h-4 w-4 mr-2" />
                        Rename
                      </DropdownMenuItem>
                      <DropdownMenuItem>
                        <Move className="h-4 w-4 mr-2" />
                        Move
                      </DropdownMenuItem>
                      <DropdownMenuItem>
                        <Share className="h-4 w-4 mr-2" />
                        Share
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem 
                        className="text-destructive"
                        onClick={() => handleDeleteItem(folder.id, "folder")}
                      >
                        <Trash2 className="h-4 w-4 mr-2" />
                        Delete
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </Card>
              ) : (
                <div
                  key={folder.id}
                  className={`flex items-center p-2 rounded hover:bg-muted cursor-pointer ${selectedItems.has(folder.id) ? 'bg-blue-50' : ''}`}
                  onClick={() => navigateToFolder(folder.id, folder)}
                >
                  <FolderIcon 
                    className="h-5 w-5 mr-3" 
                    style={{ color: folder.color || "#3b82f6" }}
                  />
                  <div className="flex-1 min-w-0">
                    <p className="font-medium truncate">{folder.name}</p>
                    {folder.description && (
                      <p className="text-sm text-muted-foreground truncate">{folder.description}</p>
                    )}
                  </div>
                  <div className="text-sm text-muted-foreground">
                    {format(new Date(folder.createdAt), "MMM d, yyyy")}
                  </div>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild onClick={(e) => e.stopPropagation()}>
                      <Button variant="ghost" size="sm">
                        <MoreHorizontal className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent>
                      <DropdownMenuItem>
                        <Edit3 className="h-4 w-4 mr-2" />
                        Rename
                      </DropdownMenuItem>
                      <DropdownMenuItem>
                        <Move className="h-4 w-4 mr-2" />
                        Move
                      </DropdownMenuItem>
                      <DropdownMenuItem>
                        <Share className="h-4 w-4 mr-2" />
                        Share
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem 
                        className="text-destructive"
                        onClick={() => handleDeleteItem(folder.id, "folder")}
                      >
                        <Trash2 className="h-4 w-4 mr-2" />
                        Delete
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              )
            ))}

            {/* Documents */}
            {folderContents?.documents?.map((document) => {
              const FileIcon = getFileIcon(document.fileType);
              
              return viewMode === "grid" ? (
                <Card 
                  key={document.id}
                  className={`p-3 cursor-pointer hover:shadow-md transition-shadow ${selectedItems.has(document.id) ? 'ring-2 ring-blue-500' : ''}`}
                  onClick={() => toggleItemSelection(document.id)}
                >
                  <div className="flex flex-col items-center text-center">
                    <FileIcon className="h-12 w-12 mb-2 text-muted-foreground" />
                    <h3 className="font-medium text-sm truncate w-full" title={document.name}>
                      {document.name}
                    </h3>
                    <p className="text-xs text-muted-foreground">
                      {formatFileSize(document.fileSize)}
                    </p>
                    <Badge variant="outline" className="mt-1 text-xs">
                      {document.category}
                    </Badge>
                  </div>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild onClick={(e) => e.stopPropagation()}>
                      <Button variant="ghost" size="sm" className="absolute top-2 right-2">
                        <MoreHorizontal className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent>
                      <DropdownMenuItem>
                        <Download className="h-4 w-4 mr-2" />
                        Download
                      </DropdownMenuItem>
                      <DropdownMenuItem>
                        <Edit3 className="h-4 w-4 mr-2" />
                        Rename
                      </DropdownMenuItem>
                      <DropdownMenuItem>
                        <Move className="h-4 w-4 mr-2" />
                        Move
                      </DropdownMenuItem>
                      <DropdownMenuItem>
                        <Share className="h-4 w-4 mr-2" />
                        Share
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem 
                        className="text-destructive"
                        onClick={() => handleDeleteItem(document.id, "document")}
                      >
                        <Trash2 className="h-4 w-4 mr-2" />
                        Delete
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </Card>
              ) : (
                <div
                  key={document.id}
                  className={`flex items-center p-2 rounded hover:bg-muted cursor-pointer ${selectedItems.has(document.id) ? 'bg-blue-50' : ''}`}
                  onClick={() => toggleItemSelection(document.id)}
                >
                  <FileIcon className="h-5 w-5 mr-3 text-muted-foreground" />
                  <div className="flex-1 min-w-0">
                    <p className="font-medium truncate">{document.name}</p>
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <span>{formatFileSize(document.fileSize)}</span>
                      <Badge variant="outline" className="text-xs">
                        {document.category}
                      </Badge>
                    </div>
                  </div>
                  <div className="text-sm text-muted-foreground">
                    {format(new Date(document.createdAt), "MMM d, yyyy")}
                  </div>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild onClick={(e) => e.stopPropagation()}>
                      <Button variant="ghost" size="sm">
                        <MoreHorizontal className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent>
                      <DropdownMenuItem>
                        <Download className="h-4 w-4 mr-2" />
                        Download
                      </DropdownMenuItem>
                      <DropdownMenuItem>
                        <Edit3 className="h-4 w-4 mr-2" />
                        Rename
                      </DropdownMenuItem>
                      <DropdownMenuItem>
                        <Move className="h-4 w-4 mr-2" />
                        Move
                      </DropdownMenuItem>
                      <DropdownMenuItem>
                        <Share className="h-4 w-4 mr-2" />
                        Share
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem 
                        className="text-destructive"
                        onClick={() => handleDeleteItem(document.id, "document")}
                      >
                        <Trash2 className="h-4 w-4 mr-2" />
                        Delete
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Upload Dialog */}
      <DocumentUploadForm 
        open={isUploadOpen} 
        onOpenChange={setIsUploadOpen}
        currentFolderId={currentFolderId}
      />

      {/* Create Folder Dialog */}
      <Dialog open={isCreateFolderOpen} onOpenChange={setIsCreateFolderOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Create New Folder</DialogTitle>
            <DialogDescription>
              Create a new folder to organize your documents.
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4">
            <div>
              <Label htmlFor="folder-name">Folder Name *</Label>
              <Input
                id="folder-name"
                placeholder="Enter folder name"
                value={newFolderName}
                onChange={(e) => setNewFolderName(e.target.value)}
              />
            </div>

            <div>
              <Label htmlFor="folder-description">Description</Label>
              <Input
                id="folder-description"
                placeholder="Optional description"
                value={newFolderDescription}
                onChange={(e) => setNewFolderDescription(e.target.value)}
              />
            </div>

            <div>
              <Label htmlFor="folder-color">Color</Label>
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  id="folder-color"
                  value={newFolderColor}
                  onChange={(e) => setNewFolderColor(e.target.value)}
                  className="w-12 h-8 rounded border"
                />
                <span className="text-sm text-muted-foreground">{newFolderColor}</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="folder-client">Client (Optional)</Label>
                <Select value={selectedClientId} onValueChange={setSelectedClientId}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select client" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="">No client</SelectItem>
                    {clients.map((client) => (
                      <SelectItem key={client.id} value={client.id}>
                        {client.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="folder-project">Project (Optional)</Label>
                <Select value={selectedProjectId} onValueChange={setSelectedProjectId}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select project" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="">No project</SelectItem>
                    {projects.map((project) => (
                      <SelectItem key={project.id} value={project.id}>
                        {project.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setIsCreateFolderOpen(false)}>
              Cancel
            </Button>
            <Button 
              onClick={handleCreateFolder}
              disabled={!newFolderName.trim() || createFolderMutation.isPending}
            >
              {createFolderMutation.isPending ? "Creating..." : "Create Folder"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}