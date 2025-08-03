import { useQuery } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { MobileHeader } from "@/components/mobile/MobileHeader";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, Building2, Calendar, DollarSign, User, FileText, Camera, Video, Download, Eye } from "lucide-react";
import { ProjectConversations } from "@/components/project-conversations";
import { ProjectTeam } from "@/components/project-team";
import { format } from "date-fns";
import type { DocumentWithDetails } from "@shared/schema";

interface ProjectDetailProps {
  params: { id: string };
}

export default function ProjectDetail({ params }: ProjectDetailProps) {
  const [, navigate] = useLocation();
  
  const { data: project, isLoading } = useQuery({
    queryKey: ['/api/projects', params.id],
  });

  const { data: projectDocuments = [] } = useQuery<DocumentWithDetails[]>({
    queryKey: ['/api/documents', 'project', params.id],
    queryFn: () => fetch(`/api/documents?projectId=${params.id}`).then(res => res.json()),
  });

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
              <CardTitle className="flex items-center gap-2">
                <FileText className="h-5 w-5" />
                Project Files & Media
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
                <div className="space-y-3">
                  {projectDocuments.map((doc) => (
                    <div key={doc.id} className="flex items-center gap-3 p-3 border rounded-lg">
                      <div className="flex-shrink-0">
                        {doc.category === 'photo' ? (
                          <Camera className="h-5 w-5 text-blue-500" />
                        ) : doc.category === 'video' ? (
                          <Video className="h-5 w-5 text-purple-500" />
                        ) : (
                          <FileText className="h-5 w-5 text-gray-500" />
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-gray-900 truncate">{doc.name}</p>
                        {doc.description && (
                          <p className="text-sm text-gray-500 truncate">{doc.description}</p>
                        )}
                        <div className="flex items-center gap-2 mt-1">
                          <Badge variant="secondary" className="text-xs">
                            {doc.category}
                          </Badge>
                          <span className="text-xs text-gray-400">
                            {format(new Date(doc.createdAt), 'MMM dd, yyyy')}
                          </span>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <p className="text-sm text-gray-500">
                          {(doc.fileSize / 1024 / 1024).toFixed(1)} MB
                        </p>
                        <div className="flex gap-1">
                          {(doc.category === 'photo' || doc.fileType?.startsWith('image/')) && (
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => window.open(doc.filePath, '_blank')}
                              className="h-8 w-8 p-0"
                            >
                              <Eye className="h-4 w-4" />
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
                            className="h-8 w-8 p-0"
                          >
                            <Download className="h-4 w-4" />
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
    </div>
  );
}