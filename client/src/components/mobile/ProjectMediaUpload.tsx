import { useState, useRef } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Camera, Video, Upload, X, FileText, Image, PlayCircle } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import type { Project, User } from "@shared/schema";

interface ProjectMediaUploadProps {
  onComplete?: () => void;
}

interface UploadFile {
  file: File;
  preview?: string;
  type: 'photo' | 'video' | 'document';
  id: string;
}

export function ProjectMediaUpload({ onComplete }: ProjectMediaUploadProps) {
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [selectedProjectId, setSelectedProjectId] = useState<string>("");
  const [description, setDescription] = useState("");
  const [uploadFiles, setUploadFiles] = useState<UploadFile[]>([]);
  const [isUploading, setIsUploading] = useState(false);

  // Fetch projects for selection
  const { data: projects = [] } = useQuery<Project[]>({
    queryKey: ["/api/projects"],
  });

  // Get current user
  const { data: user } = useQuery<User>({
    queryKey: ["/api/auth/user"],
  });

  const uploadMutation = useMutation({
    mutationFn: async ({ projectId, files, description }: { 
      projectId: string; 
      files: UploadFile[]; 
      description: string; 
    }) => {
      const uploadPromises = files.map(async (uploadFile) => {
        // Get upload URL from object storage
        const response = await apiRequest("POST", "/api/objects/upload");
        const responseData = await response.json();
        const uploadURL = responseData.uploadURL;
        
        console.log("Got upload URL:", uploadURL);
        
        // Upload file to object storage
        const uploadResponse = await fetch(uploadURL, {
          method: "PUT",
          body: uploadFile.file,
        });

        if (!uploadResponse.ok) {
          throw new Error(`Failed to upload ${uploadFile.file.name}`);
        }

        // Save document record with object storage path
        const category = uploadFile.type === 'photo' ? 'photo' : 
                        uploadFile.type === 'video' ? 'video' : 'other';
        
        console.log("Saving document with upload URL:", uploadURL);
        
        // Create the document with a placeholder path first, then update with actual URL
        const documentData = {
          name: uploadFile.file.name,
          description: description || `${uploadFile.type} from field`,
          category,
          fileType: uploadFile.file.type,
          fileSize: uploadFile.file.size,
          fileName: uploadFile.file.name,
          filePath: uploadURL, // Store the actual upload URL
          projectId,
          isPublic: false,
          tags: ['field-upload', uploadFile.type]
        };
        
        console.log("Document data being sent:", documentData);
        
        const docResponse = await apiRequest("POST", "/api/documents", documentData);
        return await docResponse.json();
      });

      return await Promise.all(uploadPromises);
    },
    onSuccess: () => {
      toast({
        title: "Success",
        description: `${uploadFiles.length} file(s) uploaded successfully`,
      });
      queryClient.invalidateQueries({ queryKey: ["/api/documents"] });
      setUploadFiles([]);
      setDescription("");
      setSelectedProjectId("");
      onComplete?.();
    },
    onError: (error: any) => {
      toast({
        title: "Upload Failed",
        description: error.message || "Failed to upload files",
        variant: "destructive",
      });
    },
  });

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files || []);
    
    files.forEach((file) => {
      const fileType = file.type.startsWith('image/') ? 'photo' : 
                      file.type.startsWith('video/') ? 'video' : 'document';
      
      const uploadFile: UploadFile = {
        file,
        type: fileType,
        id: Math.random().toString(36).substr(2, 9),
      };

      // Create preview for images
      if (fileType === 'photo') {
        const reader = new FileReader();
        reader.onload = (e) => {
          setUploadFiles(prev => prev.map(f => 
            f.id === uploadFile.id ? { ...f, preview: e.target?.result as string } : f
          ));
        };
        reader.readAsDataURL(file);
      }

      setUploadFiles(prev => [...prev, uploadFile]);
    });

    // Reset input
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleCameraCapture = () => {
    if (fileInputRef.current) {
      fileInputRef.current.setAttribute('capture', 'environment');
      fileInputRef.current.setAttribute('accept', 'image/*');
      fileInputRef.current.click();
    }
  };

  const handleVideoCapture = () => {
    if (fileInputRef.current) {
      fileInputRef.current.setAttribute('capture', 'environment');
      fileInputRef.current.setAttribute('accept', 'video/*');
      fileInputRef.current.click();
    }
  };

  const handleFileUpload = () => {
    if (fileInputRef.current) {
      fileInputRef.current.removeAttribute('capture');
      fileInputRef.current.setAttribute('accept', 'image/*,video/*,.pdf,.doc,.docx,.xlsx,.xls');
      fileInputRef.current.click();
    }
  };

  const removeFile = (id: string) => {
    setUploadFiles(prev => prev.filter(f => f.id !== id));
  };

  const handleUpload = () => {
    if (!selectedProjectId) {
      toast({
        title: "Project Required",
        description: "Please select a project for these files",
        variant: "destructive",
      });
      return;
    }

    if (uploadFiles.length === 0) {
      toast({
        title: "No Files",
        description: "Please select files to upload",
        variant: "destructive",
      });
      return;
    }

    setIsUploading(true);
    uploadMutation.mutate({
      projectId: selectedProjectId,
      files: uploadFiles,
      description,
    });
  };

  const selectedProject = projects.find(p => p.id === selectedProjectId);

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Camera className="h-5 w-5" />
            Field Media Upload
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Project Selection */}
          <div className="space-y-2">
            <label className="text-sm font-medium">Select Project *</label>
            <Select value={selectedProjectId} onValueChange={setSelectedProjectId}>
              <SelectTrigger>
                <SelectValue placeholder="Choose project for upload" />
              </SelectTrigger>
              <SelectContent>
                {projects.map((project) => (
                  <SelectItem key={project.id} value={project.id}>
                    {project.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {selectedProject && (
              <Badge variant="outline" className="text-xs">
                {selectedProject.name}
              </Badge>
            )}
          </div>

          {/* Description */}
          <div className="space-y-2">
            <label className="text-sm font-medium">Description (Optional)</label>
            <Textarea
              placeholder="Add a description for these files..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={2}
            />
          </div>

          {/* Capture Buttons */}
          <div className="grid grid-cols-3 gap-2">
            <Button
              variant="outline"
              onClick={handleCameraCapture}
              className="flex flex-col items-center gap-1 h-16"
              type="button"
            >
              <Camera className="h-5 w-5" />
              <span className="text-xs">Photo</span>
            </Button>
            <Button
              variant="outline"
              onClick={handleVideoCapture}
              className="flex flex-col items-center gap-1 h-16"
              type="button"
            >
              <Video className="h-5 w-5" />
              <span className="text-xs">Video</span>
            </Button>
            <Button
              variant="outline"
              onClick={handleFileUpload}
              className="flex flex-col items-center gap-1 h-16"
              type="button"
            >
              <Upload className="h-5 w-5" />
              <span className="text-xs">Files</span>
            </Button>
          </div>

          {/* Hidden file input */}
          <input
            ref={fileInputRef}
            type="file"
            multiple
            onChange={handleFileSelect}
            className="hidden"
          />

          {/* File Preview */}
          {uploadFiles.length > 0 && (
            <div className="space-y-3">
              <label className="text-sm font-medium">Selected Files ({uploadFiles.length})</label>
              <div className="grid grid-cols-2 gap-3">
                {uploadFiles.map((uploadFile) => (
                  <div key={uploadFile.id} className="relative border rounded-lg p-2">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => removeFile(uploadFile.id)}
                      className="absolute -top-1 -right-1 h-6 w-6 rounded-full bg-red-500 text-white hover:bg-red-600 p-0"
                    >
                      <X className="h-3 w-3" />
                    </Button>
                    
                    {uploadFile.type === 'photo' && uploadFile.preview ? (
                      <img
                        src={uploadFile.preview}
                        alt={uploadFile.file.name}
                        className="w-full h-20 object-cover rounded"
                      />
                    ) : uploadFile.type === 'video' ? (
                      <div className="w-full h-20 bg-gray-100 rounded flex items-center justify-center">
                        <PlayCircle className="h-8 w-8 text-gray-400" />
                      </div>
                    ) : (
                      <div className="w-full h-20 bg-gray-100 rounded flex items-center justify-center">
                        <FileText className="h-8 w-8 text-gray-400" />
                      </div>
                    )}
                    
                    <div className="mt-1 text-xs text-gray-600 truncate">
                      {uploadFile.file.name}
                    </div>
                    <div className="text-xs text-gray-400">
                      {(uploadFile.file.size / 1024 / 1024).toFixed(1)} MB
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Upload Button */}
          <Button
            onClick={handleUpload}
            disabled={!selectedProjectId || uploadFiles.length === 0 || isUploading}
            className="w-full"
          >
            {isUploading ? "Uploading..." : `Upload ${uploadFiles.length} File(s)`}
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}