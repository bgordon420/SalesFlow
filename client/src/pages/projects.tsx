import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Plus, Briefcase, Edit, Trash2, Calendar, DollarSign, Eye } from "lucide-react";
import { Link } from "wouter";
import ProjectForm from "@/components/project-form";
import { MobileHeader } from "@/components/mobile/MobileHeader";
import { ProjectWithClient } from "@shared/schema";
import { apiRequest } from "@/lib/queryClient";
import { queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

export default function Projects() {
  const [statusFilter, setStatusFilter] = useState("all");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingProject, setEditingProject] = useState<ProjectWithClient | null>(null);
  const { toast } = useToast();

  const { data: projects = [], isLoading } = useQuery<ProjectWithClient[]>({
    queryKey: ["/api/projects", statusFilter],
    queryFn: () => {
      const params = new URLSearchParams();
      if (statusFilter && statusFilter !== "all") {
        params.append("status", statusFilter);
      }
      const url = `/api/projects${params.toString() ? `?${params.toString()}` : ''}`;
      return fetch(url).then(res => res.json());
    },
  });

  const deleteProjectMutation = useMutation({
    mutationFn: async (id: string) => {
      await apiRequest("DELETE", `/api/projects/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/projects"] });
      queryClient.invalidateQueries({ queryKey: ["/api/dashboard/metrics"] });
      toast({
        title: "Success",
        description: "Project deleted successfully",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to delete project",
        variant: "destructive",
      });
    },
  });

  const updateStatusMutation = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: string }) => {
      return await apiRequest("PATCH", `/api/projects/${id}`, { status });
    },
    onSuccess: (data, variables) => {
      // Invalidate and refetch projects data
      queryClient.invalidateQueries({ queryKey: ["/api/projects"] });
      queryClient.invalidateQueries({ queryKey: ["/api/dashboard/metrics"] });
      
      // Optionally update the cache directly for immediate UI update
      queryClient.setQueryData(["/api/projects", statusFilter], (oldData: ProjectWithClient[] | undefined) => {
        if (!oldData) return oldData;
        return oldData.map(project => 
          project.id === variables.id 
            ? { ...project, status: variables.status }
            : project
        );
      });
      
      toast({
        title: "Success",
        description: "Project status updated successfully",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to update project status",
        variant: "destructive",
      });
    },
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'budgeting':
        return 'bg-purple-100 text-purple-800';
      case 'bid_for_award':
        return 'bg-blue-100 text-blue-800';
      case 'bid_awaiting_response':
        return 'bg-yellow-100 text-yellow-800';
      case 'lost_bid':
        return 'bg-red-100 text-red-800';
      case 'awarded':
        return 'bg-green-100 text-green-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'budgeting':
        return 'Budgeting';
      case 'bid_for_award':
        return 'Bid for Award';
      case 'bid_awaiting_response':
        return 'Bid Awaiting Response';
      case 'lost_bid':
        return 'Lost Bid';
      case 'awarded':
        return 'Awarded';
      default:
        return status;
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

  const formatDate = (date: Date | null) => {
    if (!date) return '-';
    return new Date(date).toLocaleDateString();
  };

  const handleEdit = (project: ProjectWithClient) => {
    setEditingProject(project);
    setDialogOpen(true);
  };

  const handleDelete = (id: string) => {
    if (confirm("Are you sure you want to delete this project?")) {
      deleteProjectMutation.mutate(id);
    }
  };

  const handleDialogClose = () => {
    setDialogOpen(false);
    setEditingProject(null);
    // Force refresh of projects list
    queryClient.invalidateQueries({ queryKey: ["/api/projects"] });
  };

  const handleStatusChange = (projectId: string, newStatus: string) => {
    updateStatusMutation.mutate({ id: projectId, status: newStatus });
  };

  const filteredProjects = projects.filter((project: ProjectWithClient) => {
    return !statusFilter || statusFilter === "all" || project.status === statusFilter;
  });

  return (
    <div className="py-6">
      <MobileHeader title="Projects" showBack={true} showSearch={true} showGlobalSearch={true} />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-8">
        {/* Page Header */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div className="flex-1 min-w-0">
            <h2 className="text-xl md:text-2xl lg:text-3xl font-bold leading-7 text-gray-900 truncate">
              Projects
            </h2>
            <p className="mt-1 text-xs md:text-sm text-gray-500">
              Track your sales opportunities and project pipeline.
            </p>
          </div>
          <div className="flex">
            <Button onClick={() => {
              setEditingProject(null);
              setDialogOpen(true);
            }} className="w-full md:w-auto">
              <Plus className="mr-2 h-4 w-4" />
              Add Project
            </Button>
            
            <Dialog open={dialogOpen} onOpenChange={handleDialogClose}>
              <DialogContent className="sm:max-w-[600px] w-[95vw] max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle>{editingProject ? 'Edit Project' : 'Add New Project'}</DialogTitle>
                </DialogHeader>
                <ProjectForm
                  project={editingProject}
                  onSuccess={handleDialogClose}
                />
              </DialogContent>
            </Dialog>
          </div>
        </div>

        {/* Filters */}
        <Card className="mt-8">
          <CardHeader>
            <CardTitle>Filter Projects</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger>
                  <SelectValue placeholder="All Statuses" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Statuses</SelectItem>
                  <SelectItem value="budgeting">Budgeting</SelectItem>
                  <SelectItem value="bid_for_award">Bid for Award</SelectItem>
                  <SelectItem value="bid_awaiting_response">Bid Awaiting Response</SelectItem>
                  <SelectItem value="lost_bid">Lost Bid</SelectItem>
                  <SelectItem value="awarded">Awarded</SelectItem>
                  <SelectItem value="complete">Complete</SelectItem>
                </SelectContent>
              </Select>
              <Button variant="outline" onClick={() => setStatusFilter("all")}>
                Clear Filters
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Projects List */}
        <Card className="mt-8">
          <CardHeader>
            <CardTitle className="flex items-center">
              <Briefcase className="mr-2 h-5 w-5" />
              Project Pipeline ({filteredProjects.length})
            </CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="text-center py-8">Loading projects...</div>
            ) : filteredProjects.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                {projects.length === 0 ? "No projects found. Add your first project to get started." : "No projects match your filter criteria."}
              </div>
            ) : (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Project Name</TableHead>
                      <TableHead>Client</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Estimated Value</TableHead>
                      <TableHead>Timeline</TableHead>
                      <TableHead>Description</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredProjects.map((project: ProjectWithClient) => (
                      <TableRow key={`${project.id}-${project.status}`}>
                        <TableCell className="font-medium">{project.name}</TableCell>
                        <TableCell>{project.client.name}</TableCell>
                        <TableCell>
                          <Select 
                            value={project.status} 
                            onValueChange={(newStatus) => handleStatusChange(project.id, newStatus)}
                            disabled={updateStatusMutation.isPending}
                          >
                            <SelectTrigger className="w-auto min-w-[160px] border-none shadow-none p-0 h-auto">
                              <SelectValue asChild>
                                <Badge className={getStatusColor(project.status)}>
                                  {getStatusLabel(project.status)}
                                </Badge>
                              </SelectValue>
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="budgeting">
                                <div className="flex items-center">
                                  <Badge className={getStatusColor('budgeting')}>
                                    Budgeting
                                  </Badge>
                                </div>
                              </SelectItem>
                              <SelectItem value="bid_for_award">
                                <div className="flex items-center">
                                  <Badge className={getStatusColor('bid_for_award')}>
                                    Bid for Award
                                  </Badge>
                                </div>
                              </SelectItem>
                              <SelectItem value="bid_awaiting_response">
                                <div className="flex items-center">
                                  <Badge className={getStatusColor('bid_awaiting_response')}>
                                    Bid Awaiting Response
                                  </Badge>
                                </div>
                              </SelectItem>
                              <SelectItem value="lost_bid">
                                <div className="flex items-center">
                                  <Badge className={getStatusColor('lost_bid')}>
                                    Lost Bid
                                  </Badge>
                                </div>
                              </SelectItem>
                              <SelectItem value="awarded">
                                <div className="flex items-center">
                                  <Badge className={getStatusColor('awarded')}>
                                    Awarded
                                  </Badge>
                                </div>
                              </SelectItem>
                            </SelectContent>
                          </Select>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center">
                            <DollarSign className="mr-1 h-3 w-3" />
                            {formatCurrency(project.estimatedValue)}
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="space-y-1 text-sm">
                            {project.startDate && (
                              <div className="flex items-center">
                                <Calendar className="mr-1 h-3 w-3" />
                                Start: {formatDate(project.startDate)}
                              </div>
                            )}
                            {project.endDate && (
                              <div className="flex items-center">
                                <Calendar className="mr-1 h-3 w-3" />
                                End: {formatDate(project.endDate)}
                              </div>
                            )}
                          </div>
                        </TableCell>
                        <TableCell className="max-w-xs truncate">
                          {project.description || '-'}
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex justify-end space-x-2">
                            <Link href={`/projects/${project.id}`}>
                              <Button
                                variant="outline"
                                size="sm"
                              >
                                <Eye className="h-4 w-4" />
                              </Button>
                            </Link>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleEdit(project)}
                            >
                              <Edit className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleDelete(project.id)}
                              disabled={deleteProjectMutation.isPending}
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
