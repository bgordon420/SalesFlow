import { useState, useEffect, useRef } from "react";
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
  Share,
  Users,
  CheckSquare,
  Square,
  Copy,
  Archive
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
  const [selectedItemsType, setSelectedItemsType] = useState<Map<string, "folder" | "document">>(new Map());
  const [isUploadOpen, setIsUploadOpen] = useState(false);
  const [isCreateFolderOpen, setIsCreateFolderOpen] = useState(false);
  const [isShareDialogOpen, setIsShareDialogOpen] = useState(false);
  const [shareItemId, setShareItemId] = useState<string>("");
  const [shareItemType, setShareItemType] = useState<"folder" | "document">("folder");
  const [newFolderName, setNewFolderName] = useState("");
  const [newFolderDescription, setNewFolderDescription] = useState("");
  const [newFolderColor, setNewFolderColor] = useState("#3b82f6");
  const [selectedClientId, setSelectedClientId] = useState<string>("");
  const [selectedProjectId, setSelectedProjectId] = useState<string>("");
  const [draggedItem, setDraggedItem] = useState<{id: string; type: "folder" | "document"} | null>(null);
  const [dragOverFolder, setDragOverFolder] = useState<string | null>(null);
  const [bulkSelectMode, setBulkSelectMode] = useState(false);
  
  const fileInputRef = useRef<HTMLInputElement>(null);
  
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

  const toggleItemSelection = (id: string, type: "folder" | "document") => {
    const newSelection = new Set(selectedItems);
    const newSelectionType = new Map(selectedItemsType);
    
    if (newSelection.has(id)) {
      newSelection.delete(id);
      newSelectionType.delete(id);
    } else {
      newSelection.add(id);
      newSelectionType.set(id, type);
    }
    
    setSelectedItems(newSelection);
    setSelectedItemsType(newSelectionType);
  };

  const selectAllItems = () => {
    const allItems = new Set<string>();
    const allItemTypes = new Map<string, "folder" | "document">();
    
    folderContents?.folders?.forEach(folder => {
      allItems.add(folder.id);
      allItemTypes.set(folder.id, "folder");
    });
    
    folderContents?.documents?.forEach(doc => {
      allItems.add(doc.id);
      allItemTypes.set(doc.id, "document");
    });
    
    setSelectedItems(allItems);
    setSelectedItemsType(allItemTypes);
  };

  const clearSelection = () => {
    setSelectedItems(new Set());
    setSelectedItemsType(new Map());
    setBulkSelectMode(false);
  };

  // Drag and drop handlers
  const handleDragStart = (e: React.DragEvent, id: string, type: "folder" | "document") => {
    setDraggedItem({ id, type });
    e.dataTransfer.effectAllowed = "move";
  };

  const handleDragOver = (e: React.DragEvent, folderId: string | null) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
    setDragOverFolder(folderId);
  };

  const handleDragLeave = () => {
    setDragOverFolder(null);
  };

  const handleDrop = (e: React.DragEvent, targetFolderId: string | null) => {
    e.preventDefault();
    setDragOverFolder(null);
    
    if (!draggedItem) return;
    
    // Don't allow dropping a folder into itself
    if (draggedItem.type === "folder" && draggedItem.id === targetFolderId) return;
    
    moveItemMutation.mutate({
      itemId: draggedItem.id,
      itemType: draggedItem.type,
      targetFolderId
    });
    
    setDraggedItem(null);
  };

  // Bulk operations
  const bulkDeleteMutation = useMutation({
    mutationFn: async (items: { id: string; type: "folder" | "document" }[]) => {
      await Promise.all(
        items.map(item => 
          apiRequest("DELETE", `/api/${item.type === "folder" ? "folders" : "documents"}/${item.id}`)
        )
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/explorer"] });
      toast({
        title: "Success",
        description: `${selectedItems.size} items deleted successfully`,
      });
      clearSelection();
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to delete selected items",
        variant: "destructive",
      });
    },
  });

  const bulkMoveMutation = useMutation({
    mutationFn: async ({ items, targetFolderId }: { 
      items: { id: string; type: "folder" | "document" }[]; 
      targetFolderId: string | null;
    }) => {
      await Promise.all(
        items.map(item => 
          apiRequest("PUT", `/api/${item.type === "folder" ? "folders" : "documents"}/${item.id}/move`, {
            folderId: targetFolderId
          })
        )
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/explorer"] });
      toast({
        title: "Success",
        description: `${selectedItems.size} items moved successfully`,
      });
      clearSelection();
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to move selected items",
        variant: "destructive",
      });
    },
  });

  const moveItemMutation = useMutation({
    mutationFn: async ({ itemId, itemType, targetFolderId }: {
      itemId: string;
      itemType: "folder" | "document";
      targetFolderId: string | null;
    }) => {
      await apiRequest("PUT", `/api/${itemType === "folder" ? "folders" : "documents"}/${itemId}/move`, {
        folderId: targetFolderId
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/explorer"] });
      toast({
        title: "Success",
        description: "Item moved successfully",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to move item",
        variant: "destructive",
      });
    },
  });

  const bulkArchiveMutation = useMutation({
    mutationFn: async (items: { id: string; type: "folder" | "document" }[]) => {
      await Promise.all(
        items.map(item => 
          apiRequest("PUT", `/api/${item.type === "folder" ? "folders" : "documents"}/${item.id}/archive`)
        )
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/explorer"] });
      toast({
        title: "Success",
        description: `${selectedItems.size} items archived successfully`,
      });
      clearSelection();
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to archive selected items",
        variant: "destructive",
      });
    },
  });

  const handleBulkDelete = () => {
    const items = Array.from(selectedItems).map(id => ({
      id,
      type: selectedItemsType.get(id)!
    }));
    bulkDeleteMutation.mutate(items);
  };

  const handleBulkArchive = () => {
    const items = Array.from(selectedItems).map(id => ({
      id,
      type: selectedItemsType.get(id)!
    }));
    bulkArchiveMutation.mutate(items);
  };

  const handleShare = (id: string, type: "folder" | "document") => {
    setShareItemId(id);
    setShareItemType(type);
    setIsShareDialogOpen(true);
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
            
            <Button
              variant={bulkSelectMode ? "default" : "outline"}
              size="sm"
              onClick={() => setBulkSelectMode(!bulkSelectMode)}
            >
              <CheckSquare className="h-4 w-4 mr-2" />
              Select
            </Button>
            
            {selectedItems.size > 0 && (
              <>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={selectAllItems}
                >
                  Select All
                </Button>
                
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleBulkDelete}
                  disabled={bulkDeleteMutation.isPending}
                >
                  <Trash2 className="h-4 w-4 mr-2" />
                  Delete ({selectedItems.size})
                </Button>
                
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleBulkArchive}
                  disabled={bulkArchiveMutation.isPending}
                >
                  <Archive className="h-4 w-4 mr-2" />
                  Archive ({selectedItems.size})
                </Button>
                
                <Button
                  variant="outline"
                  size="sm"
                  onClick={clearSelection}
                >
                  Clear Selection
                </Button>
              </>
            )}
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
      <div 
        className="flex-1 overflow-auto p-4"
        onDragOver={(e) => handleDragOver(e, currentFolderId)}
        onDragLeave={handleDragLeave}
        onDrop={(e) => handleDrop(e, currentFolderId)}
      >
        {isLoading ? (
          <div className="flex items-center justify-center h-64">
            <div className="text-muted-foreground">Loading...</div>
          </div>
        ) : (
          <div className={`${viewMode === "grid" ? "grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 xl:grid-cols-8 gap-4" : "space-y-1"} ${dragOverFolder === currentFolderId ? "bg-blue-50 border-2 border-dashed border-blue-300" : ""}`}>
            {/* Folders */}
            {folderContents?.folders?.map((folder) => (
              viewMode === "grid" ? (
                <Card 
                  key={folder.id}
                  className={`p-3 cursor-pointer hover:shadow-md transition-shadow relative ${selectedItems.has(folder.id) ? 'ring-2 ring-blue-500' : ''} ${dragOverFolder === folder.id ? 'bg-blue-50 border-2 border-dashed border-blue-300' : ''}`}
                  draggable
                  onDragStart={(e) => handleDragStart(e, folder.id, "folder")}
                  onDragOver={(e) => handleDragOver(e, folder.id)}
                  onDragLeave={handleDragLeave}
                  onDrop={(e) => handleDrop(e, folder.id)}
                  onClick={(e) => {
                    if (bulkSelectMode) {
                      e.preventDefault();
                      toggleItemSelection(folder.id, "folder");
                    } else {
                      navigateToFolder(folder.id, folder);
                    }
                  }}
                >
                  {bulkSelectMode && (
                    <div className="absolute top-2 left-2 z-10">
                      {selectedItems.has(folder.id) ? 
                        <CheckSquare className="h-5 w-5 text-blue-600" /> : 
                        <Square className="h-5 w-5 text-gray-400" />
                      }
                    </div>
                  )}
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
                  className={`p-3 cursor-pointer hover:shadow-md transition-shadow relative ${selectedItems.has(document.id) ? 'ring-2 ring-blue-500' : ''}`}
                  draggable
                  onDragStart={(e) => handleDragStart(e, document.id, "document")}
                  onClick={(e) => {
                    if (bulkSelectMode) {
                      e.preventDefault();
                      toggleItemSelection(document.id, "document");
                    } else {
                      // Open document or do nothing for now
                    }
                  }}
                >
                  {bulkSelectMode && (
                    <div className="absolute top-2 left-2 z-10">
                      {selectedItems.has(document.id) ? 
                        <CheckSquare className="h-5 w-5 text-blue-600" /> : 
                        <Square className="h-5 w-5 text-gray-400" />
                      }
                    </div>
                  )}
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
                  draggable
                  onDragStart={(e) => handleDragStart(e, document.id, "document")}
                  onClick={(e) => {
                    if (bulkSelectMode) {
                      e.preventDefault();
                      toggleItemSelection(document.id, "document");
                    } else {
                      // Open document or do nothing for now
                    }
                  }}
                >
                  {bulkSelectMode && (
                    <div className="mr-3">
                      {selectedItems.has(document.id) ? 
                        <CheckSquare className="h-5 w-5 text-blue-600" /> : 
                        <Square className="h-5 w-5 text-gray-400" />
                      }
                    </div>
                  )}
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
      
      {/* Advanced Sharing Dialog */}
      <Dialog open={isShareDialogOpen} onOpenChange={setIsShareDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Share {shareItemType === "folder" ? "Folder" : "Document"}</DialogTitle>
            <DialogDescription>
              Set permissions for who can access this {shareItemType}.
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4">
            <div>
              <Label>Share with Team Members</Label>
              <div className="mt-2 space-y-2">
                <div className="flex items-center justify-between p-2 border rounded">
                  <div className="flex items-center gap-2">
                    <Users className="h-4 w-4" />
                    <span className="text-sm">All Team Members</span>
                  </div>
                  <Select defaultValue="view">
                    <SelectTrigger className="w-24">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="view">View</SelectItem>
                      <SelectItem value="edit">Edit</SelectItem>
                      <SelectItem value="admin">Admin</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>

            <div>
              <Label>Public Access</Label>
              <div className="mt-2">
                <div className="flex items-center justify-between p-2 border rounded">
                  <span className="text-sm">Anyone with link</span>
                  <Select defaultValue="none">
                    <SelectTrigger className="w-24">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="none">None</SelectItem>
                      <SelectItem value="view">View</SelectItem>
                      <SelectItem value="edit">Edit</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>

            <div>
              <Label>Add People</Label>
              <div className="flex gap-2 mt-2">
                <Input placeholder="Enter email address" className="flex-1" />
                <Button size="sm">Add</Button>
              </div>
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setIsShareDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={() => setIsShareDialogOpen(false)}>
              Save Changes
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}