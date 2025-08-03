import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { useState } from "react";
import { MobileHeader } from "@/components/mobile/MobileHeader";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, Building2, Calendar, DollarSign, User, FileText, Camera, Video, Download, Eye, X, ChevronLeft, ChevronRight, Trash2, FolderDown, CheckSquare, Square } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import { ProjectConversations } from "@/components/project-conversations";
import { ProjectTeam } from "@/components/project-team";
import { format } from "date-fns";
import type { DocumentWithDetails } from "@shared/schema";

interface ProjectDetailProps {
  params: { id: string };
}

export default function ProjectDetail({ params }: ProjectDetailProps) {
  const [, navigate] = useLocation();
  const [selectedDocuments, setSelectedDocuments] = useState<Set<string>>(new Set());
  const [isGalleryOpen, setIsGalleryOpen] = useState(false);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [selectionMode, setSelectionMode] = useState(false);
  const queryClient = useQueryClient();
  
  const { data: project, isLoading } = useQuery({
    queryKey: ['/api/projects', params.id],
  });

  const { data: projectDocuments = [] } = useQuery<DocumentWithDetails[]>({
    queryKey: ['/api/documents', 'project', params.id],
    queryFn: () => fetch(`/api/documents?projectId=${params.id}`).then(res => res.json()),
  });

  // Filter images for gallery
  const imageDocuments = projectDocuments.filter(doc => 
    doc.category === 'photo' || doc.fileType?.startsWith('image/')
  );

  // Bulk delete mutation
  const deleteMutation = useMutation({
    mutationFn: async (documentIds: string[]) => {
      await Promise.all(
        documentIds.map(id => apiRequest("DELETE", `/api/documents/${id}`))
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/documents'] });
      setSelectedDocuments(new Set());
      setSelectionMode(false);
    },
  });

  const openGallery = (docIndex: number) => {
    const imageIndex = imageDocuments.findIndex(img => img.id === projectDocuments[docIndex].id);
    if (imageIndex !== -1) {
      setCurrentImageIndex(imageIndex);
      setIsGalleryOpen(true);
    }
  };

  const nextImage = () => {
    setCurrentImageIndex((prev) => (prev + 1) % imageDocuments.length);
  };

  const prevImage = () => {
    setCurrentImageIndex((prev) => (prev - 1 + imageDocuments.length) % imageDocuments.length);
  };

  const toggleDocumentSelection = (docId: string) => {
    const newSelection = new Set(selectedDocuments);
    if (newSelection.has(docId)) {
      newSelection.delete(docId);
    } else {
      newSelection.add(docId);
    }
    setSelectedDocuments(newSelection);
  };

  const selectAllDocuments = () => {
    setSelectedDocuments(new Set(projectDocuments.map(doc => doc.id)));
  };

  const clearSelection = () => {
    setSelectedDocuments(new Set());
  };

  const bulkDownload = () => {
    selectedDocuments.forEach(docId => {
      const doc = projectDocuments.find(d => d.id === docId);
      if (doc) {
        const link = document.createElement('a');
        link.href = doc.filePath;
        link.download = doc.fileName || doc.name;
        link.click();
      }
    });
  };

  const bulkDelete = () => {
    if (selectedDocuments.size > 0 && confirm(`Delete ${selectedDocuments.size} selected files?`)) {
      deleteMutation.mutate(Array.from(selectedDocuments));
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'lead':
        return 'bg-blue-100 text-blue-800';
      case 'proposal':
        return 'bg-yellow-100 text-yellow-800';
      case 'awarded':
        return 'bg-green-100 text-green-800';
      case 'complete':
        return 'bg-gray-100 text-gray-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const formatCurrency = (value: string | null) => {
    if (!value) return 'TBD';
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(parseFloat(value));
  };

  if (isLoading) {
    return (
      <div className="p-8">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading project details...</p>
        </div>
      </div>
    );
  }

  if (!project) {
    return (
      <div className="p-8">
        <div className="text-center">
          <Building2 className="w-12 h-12 mx-auto mb-4 text-gray-300" />
          <h2 className="text-xl font-semibold text-gray-900 mb-2">Project not found</h2>
          <p className="text-gray-600 mb-4">The requested project could not be found.</p>
          <Button onClick={() => navigate('/projects')}>Back to Projects</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="p-8 space-y-6">
      <MobileHeader title={project?.name || "Project Details"} showBack={true} />
      <div className="flex items-center gap-4">
        <Button
          variant="outline"
          size="sm"
          onClick={() => navigate('/projects')}
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Projects
        </Button>
        <div className="flex-1">
          <h1 className="text-2xl font-bold text-gray-900">{project.name}</h1>
          <p className="text-gray-600">{project.client?.name}</p>
        </div>
        <Badge className={getStatusColor(project.status)}>
          {project.status}
        </Badge>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Project Overview */}
        <div className="lg:col-span-1 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Project Overview</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <User className="w-4 h-4" />
                  <span>Client</span>
                </div>
                <p className="font-medium">{project.client?.name}</p>
                <p className="text-sm text-gray-600">{project.client?.contactPerson}</p>
              </div>

              <div className="space-y-2">
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <DollarSign className="w-4 h-4" />
                  <span>Estimated Value</span>
                </div>
                <p className="font-medium text-lg">{formatCurrency(project.estimatedValue)}</p>
              </div>

              <div className="space-y-2">
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <Calendar className="w-4 h-4" />
                  <span>Timeline</span>
                </div>
                <div className="text-sm">
                  <p><span className="font-medium">Start:</span> {project.startDate ? format(new Date(project.startDate), 'MMM d, yyyy') : 'TBD'}</p>
                  <p><span className="font-medium">End:</span> {project.endDate ? format(new Date(project.endDate), 'MMM d, yyyy') : 'TBD'}</p>
                </div>
              </div>

              {project.description && (
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <Building2 className="w-4 h-4" />
                    <span>Description</span>
                  </div>
                  <p className="text-sm">{project.description}</p>
                </div>
              )}
            </CardContent>
          </Card>

          <ProjectTeam projectId={params.id} />
        </div>

        {/* Conversations and Documents */}
        <div className="lg:col-span-2 space-y-6">
          <ProjectConversations projectId={params.id} />
          
          {/* Project Documents */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <FileText className="h-5 w-5" />
                  Project Files & Media
                </div>
                {projectDocuments.length > 0 && (
                  <div className="flex items-center gap-2">
                    {!selectionMode ? (
                      <Button 
                        variant="outline" 
                        size="sm" 
                        onClick={() => setSelectionMode(true)}
                      >
                        <CheckSquare className="h-4 w-4 mr-2" />
                        Select
                      </Button>
                    ) : (
                      <div className="flex items-center gap-2">
                        <Button 
                          variant="outline" 
                          size="sm" 
                          onClick={selectAllDocuments}
                          disabled={selectedDocuments.size === projectDocuments.length}
                        >
                          Select All
                        </Button>
                        <Button 
                          variant="outline" 
                          size="sm" 
                          onClick={clearSelection}
                          disabled={selectedDocuments.size === 0}
                        >
                          Clear
                        </Button>
                        <Button 
                          variant="outline" 
                          size="sm" 
                          onClick={bulkDownload}
                          disabled={selectedDocuments.size === 0}
                        >
                          <FolderDown className="h-4 w-4 mr-2" />
                          Download ({selectedDocuments.size})
                        </Button>
                        <Button 
                          variant="destructive" 
                          size="sm" 
                          onClick={bulkDelete}
                          disabled={selectedDocuments.size === 0 || deleteMutation.isPending}
                        >
                          <Trash2 className="h-4 w-4 mr-2" />
                          Delete ({selectedDocuments.size})
                        </Button>
                        <Button 
                          variant="ghost" 
                          size="sm" 
                          onClick={() => {
                            setSelectionMode(false);
                            clearSelection();
                          }}
                        >
                          <X className="h-4 w-4" />
                        </Button>
                      </div>
                    )}
                  </div>
                )}
              </CardTitle>
            </CardHeader>
            <CardContent>
              {projectDocuments.length === 0 ? (
                <div className="text-center py-8">
                  <FileText className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                  <p className="text-gray-500">No files uploaded yet</p>
                  <p className="text-sm text-gray-400">Files uploaded from Field Tools will appear here</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {projectDocuments.map((doc, index) => (
                    <div key={doc.id} className={`border rounded-lg bg-white overflow-hidden shadow-sm hover:shadow-md transition-shadow relative ${
                      selectedDocuments.has(doc.id) ? 'ring-2 ring-blue-500' : ''
                    }`}>
                      {selectionMode && (
                        <div className="absolute top-2 left-2 z-10">
                          <Button
                            variant="secondary"
                            size="sm"
                            className="h-6 w-6 p-0 bg-white/90 hover:bg-white"
                            onClick={() => toggleDocumentSelection(doc.id)}
                          >
                            {selectedDocuments.has(doc.id) ? (
                              <CheckSquare className="h-4 w-4 text-blue-600" />
                            ) : (
                              <Square className="h-4 w-4 text-gray-400" />
                            )}
                          </Button>
                        </div>
                      )}
                      {/* Image Preview */}
                      {(doc.category === 'photo' || doc.fileType?.startsWith('image/')) && (
                        <div className="aspect-video bg-gray-100 relative overflow-hidden">
                          <img 
                            src={doc.filePath} 
                            alt={doc.name}
                            className="w-full h-full object-cover cursor-pointer hover:scale-105 transition-transform"
                            onClick={() => selectionMode ? toggleDocumentSelection(doc.id) : openGallery(index)}
                            onError={(e) => {
                              const target = e.target as HTMLImageElement;
                              target.style.display = 'none';
                              const parent = target.parentElement;
                              if (parent) {
                                parent.innerHTML = `
                                  <div class="w-full h-full flex items-center justify-center bg-gray-200">
                                    <svg class="h-8 w-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                                    </svg>
                                  </div>
                                `;
                              }
                            }}
                          />
                          <div className="absolute top-2 right-2">
                            <Badge variant="secondary" className="text-xs bg-white/90">
                              {doc.category}
                            </Badge>
                          </div>
                        </div>
                      )}
                      
                      {/* Non-image file placeholder */}
                      {!(doc.category === 'photo' || doc.fileType?.startsWith('image/')) && (
                        <div className="aspect-video bg-gray-100 flex items-center justify-center relative">
                          {doc.category === 'video' ? (
                            <Video className="h-12 w-12 text-purple-500" />
                          ) : (
                            <FileText className="h-12 w-12 text-gray-500" />
                          )}
                          <div className="absolute top-2 right-2">
                            <Badge variant="secondary" className="text-xs">
                              {doc.category}
                            </Badge>
                          </div>
                        </div>
                      )}
                      
                      {/* File Information */}
                      <div className="p-4">
                        <h4 className="font-medium text-gray-900 truncate mb-1">{doc.name}</h4>
                        {doc.description && (
                          <p className="text-sm text-gray-500 mb-2 line-clamp-2">{doc.description}</p>
                        )}
                        
                        <div className="flex items-center justify-between text-xs text-gray-400 mb-3">
                          <span>{format(new Date(doc.createdAt), 'MMM dd, yyyy')}</span>
                          <span>{(doc.fileSize / 1024 / 1024).toFixed(1)} MB</span>
                        </div>
                        
                        {/* Action Buttons */}
                        <div className="flex gap-2">
                          {(doc.category === 'photo' || doc.fileType?.startsWith('image/')) && (
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => window.open(doc.filePath, '_blank')}
                              className="flex-1"
                            >
                              <Eye className="h-4 w-4 mr-2" />
                              View
                            </Button>
                          )}
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => {
                              const link = document.createElement('a');
                              link.href = doc.filePath;
                              link.download = doc.fileName || doc.name;
                              link.click();
                            }}
                            className="flex-1"
                          >
                            <Download className="h-4 w-4 mr-2" />
                            Download
                          </Button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Lightbox Gallery Modal */}
      {isGalleryOpen && imageDocuments.length > 0 && (
        <div className="fixed inset-0 z-50 bg-black bg-opacity-90 flex items-center justify-center">
          <div className="relative w-full h-full flex items-center justify-center">
            {/* Close Button */}
            <Button
              variant="ghost"
              size="sm"
              className="absolute top-4 right-4 z-10 text-white hover:bg-white/20"
              onClick={() => setIsGalleryOpen(false)}
            >
              <X className="h-6 w-6" />
            </Button>

            {/* Image Counter */}
            <div className="absolute top-4 left-4 z-10 text-white bg-black/50 px-3 py-1 rounded">
              {currentImageIndex + 1} of {imageDocuments.length}
            </div>

            {/* Previous Button */}
            {imageDocuments.length > 1 && (
              <Button
                variant="ghost"
                size="sm"
                className="absolute left-4 top-1/2 transform -translate-y-1/2 z-10 text-white hover:bg-white/20"
                onClick={prevImage}
              >
                <ChevronLeft className="h-8 w-8" />
              </Button>
            )}

            {/* Next Button */}
            {imageDocuments.length > 1 && (
              <Button
                variant="ghost"
                size="sm"
                className="absolute right-4 top-1/2 transform -translate-y-1/2 z-10 text-white hover:bg-white/20"
                onClick={nextImage}
              >
                <ChevronRight className="h-8 w-8" />
              </Button>
            )}

            {/* Main Image */}
            <div className="max-w-[90vw] max-h-[90vh] flex items-center justify-center">
              <img
                src={imageDocuments[currentImageIndex]?.filePath}
                alt={imageDocuments[currentImageIndex]?.name}
                className="max-w-full max-h-full object-contain"
                onClick={(e) => e.stopPropagation()}
              />
            </div>

            {/* Image Info */}
            <div className="absolute bottom-4 left-4 right-4 z-10 text-white bg-black/50 p-4 rounded">
              <h3 className="font-medium">{imageDocuments[currentImageIndex]?.name}</h3>
              {imageDocuments[currentImageIndex]?.description && (
                <p className="text-sm opacity-80 mt-1">{imageDocuments[currentImageIndex]?.description}</p>
              )}
              <div className="flex items-center gap-4 mt-2 text-xs opacity-60">
                <span>{format(new Date(imageDocuments[currentImageIndex]?.createdAt), 'MMM dd, yyyy')}</span>
                <span>{(imageDocuments[currentImageIndex]?.fileSize / 1024 / 1024).toFixed(1)} MB</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}