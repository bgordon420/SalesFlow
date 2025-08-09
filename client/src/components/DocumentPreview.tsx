import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Download, 
  ExternalLink, 
  FileText, 
  Image, 
  Calendar,
  User,
  Briefcase,
  Clock,
  ArrowLeft,
  ArrowRight,
  ZoomIn,
  ZoomOut,
  RotateCw,
  History
} from "lucide-react";
import { format } from "date-fns";
import { useQuery } from "@tanstack/react-query";

interface DocumentVersion {
  id: string;
  version: number;
  fileName: string;
  fileSize: number;
  uploadedAt: string;
  uploadedBy: string;
  changes?: string;
  downloadUrl: string;
}

interface DocumentPreviewProps {
  isOpen: boolean;
  onClose: () => void;
  document: {
    id: string;
    name: string;
    fileName: string;
    fileType: string;
    fileSize: number;
    description?: string;
    projectId?: string;
    clientId?: string;
    uploadedAt: string;
    uploadedBy: string;
    downloadUrl: string;
    previewUrl?: string;
  } | null;
}

export function DocumentPreview({ isOpen, onClose, document }: DocumentPreviewProps) {
  const [activeTab, setActiveTab] = useState("preview");
  const [imageZoom, setImageZoom] = useState(100);
  const [imageRotation, setImageRotation] = useState(0);

  // Fetch document versions
  const { data: versions = [] } = useQuery({
    queryKey: ['/api/documents', document?.id, 'versions'],
    enabled: isOpen && !!document?.id,
  });

  // Fetch related project/client info
  const { data: relatedInfo = {} } = useQuery({
    queryKey: ['/api/documents', document?.id, 'related'],
    enabled: isOpen && !!document?.id,
  });

  if (!document) return null;

  const isImage = document.fileType?.startsWith('image/');
  const isPDF = document.fileType === 'application/pdf';
  const isPreviewable = isImage || isPDF;

  const formatFileSize = (bytes: number) => {
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    if (bytes === 0) return '0 Bytes';
    const i = Math.floor(Math.log(bytes) / Math.log(1024));
    return Math.round(bytes / Math.pow(1024, i) * 100) / 100 + ' ' + sizes[i];
  };

  const handleZoom = (delta: number) => {
    setImageZoom(prev => Math.max(25, Math.min(400, prev + delta)));
  };

  const handleRotate = () => {
    setImageRotation(prev => (prev + 90) % 360);
  };

  const getFileTypeIcon = () => {
    if (isImage) return <Image className="h-5 w-5" />;
    if (isPDF) return <FileText className="h-5 w-5" />;
    return <FileText className="h-5 w-5" />;
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-6xl max-h-[90vh] p-0">
        <DialogHeader className="p-6 pb-3 border-b">
          <div className="flex items-start justify-between">
            <div className="flex-1 min-w-0">
              <DialogTitle className="flex items-center gap-2 text-xl">
                {getFileTypeIcon()}
                <span className="truncate">{document.name}</span>
              </DialogTitle>
              <div className="flex items-center gap-4 mt-2">
                <Badge variant="outline" className="text-xs">
                  {document.fileType}
                </Badge>
                <span className="text-sm text-gray-500">
                  {formatFileSize(document.fileSize)}
                </span>
                <span className="text-sm text-gray-500">
                  {format(new Date(document.uploadedAt), 'MMM d, yyyy')}
                </span>
              </div>
            </div>
            <div className="flex items-center gap-2 ml-4">
              <Button
                variant="outline"
                size="sm"
                onClick={() => window.open(document.downloadUrl, '_blank')}
              >
                <Download className="h-4 w-4 mr-2" />
                Download
              </Button>
              {(relatedInfo as any)?.projectId && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => window.open(`/projects/${(relatedInfo as any).projectId}`, '_blank')}
                >
                  <Briefcase className="h-4 w-4 mr-2" />
                  View Project
                </Button>
              )}
            </div>
          </div>
        </DialogHeader>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="flex-1 flex flex-col min-h-0">
          <div className="px-6 py-2 border-b">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="preview" disabled={!isPreviewable}>
                Preview
              </TabsTrigger>
              <TabsTrigger value="details">Details</TabsTrigger>
              <TabsTrigger value="versions">
                Versions ({(versions as any[]).length})
              </TabsTrigger>
            </TabsList>
          </div>

          <div className="flex-1 min-h-0">
            <TabsContent value="preview" className="h-full m-0">
              {isPreviewable ? (
                <div className="h-full flex flex-col">
                  {/* Preview Controls */}
                  {isImage && (
                    <div className="flex items-center justify-center gap-2 p-4 border-b bg-gray-50">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleZoom(-25)}
                        disabled={imageZoom <= 25}
                      >
                        <ZoomOut className="h-4 w-4" />
                      </Button>
                      <span className="text-sm font-medium min-w-16 text-center">
                        {imageZoom}%
                      </span>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleZoom(25)}
                        disabled={imageZoom >= 400}
                      >
                        <ZoomIn className="h-4 w-4" />
                      </Button>
                      <div className="w-px h-6 bg-gray-300 mx-2" />
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={handleRotate}
                      >
                        <RotateCw className="h-4 w-4" />
                      </Button>
                    </div>
                  )}

                  {/* Preview Content */}
                  <div className="flex-1 flex items-center justify-center p-4 bg-gray-100 overflow-auto">
                    {isImage ? (
                      <img
                        src={document.previewUrl || document.downloadUrl}
                        alt={document.name}
                        style={{
                          transform: `scale(${imageZoom / 100}) rotate(${imageRotation}deg)`,
                          transition: 'transform 0.2s ease',
                          maxWidth: '100%',
                          maxHeight: '100%',
                        }}
                        className="object-contain"
                      />
                    ) : isPDF ? (
                      <div className="w-full h-full min-h-[600px]">
                        <iframe
                          src={`${document.downloadUrl}#view=FitH`}
                          className="w-full h-full border-0 rounded"
                          title={`Preview: ${document.name}`}
                        />
                      </div>
                    ) : null}
                  </div>
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center h-full text-center p-8">
                  <FileText className="h-16 w-16 text-gray-300 mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">
                    Preview not available
                  </h3>
                  <p className="text-gray-500 mb-4">
                    This file type cannot be previewed in the browser.
                  </p>
                  <Button
                    onClick={() => window.open(document.downloadUrl, '_blank')}
                  >
                    <Download className="h-4 w-4 mr-2" />
                    Download to view
                  </Button>
                </div>
              )}
            </TabsContent>

            <TabsContent value="details" className="m-0">
              <ScrollArea className="h-full">
                <div className="p-6 space-y-6">
                  {/* Basic Information */}
                  <div>
                    <h3 className="text-lg font-medium mb-4">File Information</h3>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="text-sm font-medium text-gray-500">File Name</label>
                        <p className="mt-1">{document.fileName}</p>
                      </div>
                      <div>
                        <label className="text-sm font-medium text-gray-500">File Type</label>
                        <p className="mt-1">{document.fileType}</p>
                      </div>
                      <div>
                        <label className="text-sm font-medium text-gray-500">File Size</label>
                        <p className="mt-1">{formatFileSize(document.fileSize)}</p>
                      </div>
                      <div>
                        <label className="text-sm font-medium text-gray-500">Uploaded</label>
                        <p className="mt-1">
                          {format(new Date(document.uploadedAt), 'MMM d, yyyy h:mm a')}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Description */}
                  {document.description && (
                    <div>
                      <label className="text-sm font-medium text-gray-500">Description</label>
                      <p className="mt-1 text-gray-900">{document.description}</p>
                    </div>
                  )}

                  {/* Related Information */}
                  {relatedInfo && (
                    <div>
                      <h3 className="text-lg font-medium mb-4">Related Information</h3>
                      <div className="space-y-3">
                        {(relatedInfo as any).project && (
                          <div className="flex items-center gap-3 p-3 bg-blue-50 rounded-lg">
                            <Briefcase className="h-5 w-5 text-blue-600" />
                            <div className="flex-1">
                              <p className="font-medium text-blue-900">
                                {(relatedInfo as any).project.name}
                              </p>
                              <p className="text-sm text-blue-600">
                                Project • {(relatedInfo as any).project.status}
                              </p>
                            </div>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => window.open(`/projects/${(relatedInfo as any).project.id}`, '_blank')}
                            >
                              <ExternalLink className="h-4 w-4" />
                            </Button>
                          </div>
                        )}
                        
                        {(relatedInfo as any).client && (
                          <div className="flex items-center gap-3 p-3 bg-green-50 rounded-lg">
                            <User className="h-5 w-5 text-green-600" />
                            <div className="flex-1">
                              <p className="font-medium text-green-900">
                                {(relatedInfo as any).client.name}
                              </p>
                              <p className="text-sm text-green-600">
                                {(relatedInfo as any).client.company} • {(relatedInfo as any).client.category}
                              </p>
                            </div>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => window.open(`/client/${(relatedInfo as any).client.id}`, '_blank')}
                            >
                              <ExternalLink className="h-4 w-4" />
                            </Button>
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              </ScrollArea>
            </TabsContent>

            <TabsContent value="versions" className="m-0">
              <ScrollArea className="h-full">
                <div className="p-6">
                  <div className="flex items-center gap-2 mb-6">
                    <History className="h-5 w-5" />
                    <h3 className="text-lg font-medium">Version History</h3>
                  </div>

                  {(versions as DocumentVersion[]).length > 0 ? (
                    <div className="space-y-4">
                      {(versions as DocumentVersion[]).map((version: DocumentVersion, index: number) => (
                        <div
                          key={version.id}
                          className={`flex items-center gap-4 p-4 rounded-lg border ${
                            index === 0 ? 'bg-blue-50 border-blue-200' : 'bg-white'
                          }`}
                        >
                          <div className="flex-shrink-0">
                            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                              index === 0 ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-600'
                            }`}>
                              v{version.version}
                            </div>
                          </div>
                          
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 mb-1">
                              <p className="font-medium truncate">
                                {version.fileName}
                              </p>
                              {index === 0 && (
                                <Badge className="bg-blue-600">Current</Badge>
                              )}
                            </div>
                            <div className="flex items-center gap-4 text-sm text-gray-500">
                              <span className="flex items-center gap-1">
                                <User className="h-3 w-3" />
                                {version.uploadedBy}
                              </span>
                              <span className="flex items-center gap-1">
                                <Calendar className="h-3 w-3" />
                                {format(new Date(version.uploadedAt), 'MMM d, yyyy h:mm a')}
                              </span>
                              <span>{formatFileSize(version.fileSize)}</span>
                            </div>
                            {version.changes && (
                              <p className="text-sm text-gray-600 mt-2">
                                {version.changes}
                              </p>
                            )}
                          </div>

                          <div className="flex items-center gap-2">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => window.open(version.downloadUrl, '_blank')}
                            >
                              <Download className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-8">
                      <Clock className="mx-auto h-12 w-12 text-gray-300 mb-4" />
                      <h3 className="text-lg font-medium text-gray-900 mb-2">
                        No version history
                      </h3>
                      <p className="text-gray-500">
                        This document doesn't have any previous versions yet.
                      </p>
                    </div>
                  )}
                </div>
              </ScrollArea>
            </TabsContent>
          </div>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}