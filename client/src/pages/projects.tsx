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
import { getStatusColor, getStatusLabel, getAllStatuses } from "@/lib/statusUtils";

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
      const response = await apiRequest("PATCH", `/api/projects/${id}`, { status });
      return response;
    },
    onMutate: async ({ id, status }) => {
      // Cancel any outgoing refetches
      await queryClient.cancelQueries({ queryKey: ["/api/projects", statusFilter] });

      // Snapshot the previous value
      const previousProjects = queryClient.getQueryData(["/api/projects", statusFilter]);

      // Optimistically update to the new value
      queryClient.setQueryData(["/api/projects", statusFilter], (old: ProjectWithClient[] | undefined) => {
        if (!old) return old;
        return old.map(project => 
          project.id === id ? { ...project, status } : project
        );
      });

      return { previousProjects };
    },
    onError: (err, variables, context) => {
      // If the mutation fails, use the context to roll back
      if (context?.previousProjects) {
        queryClient.setQueryData(["/api/projects", statusFilter], context.previousProjects);
      }
      toast({
        title: "Error",
        description: "Failed to update project status",
        variant: "destructive",
      });
    },
    onSuccess: () => {
      toast({
        title: "Success",
        description: "Project status updated successfully",
      });
    },
    onSettled: () => {
      // Always refetch after error or success
      queryClient.invalidateQueries({ queryKey: ["/api/projects"] });
      queryClient.invalidateQueries({ queryKey: ["/api/dashboard/metrics"] });
    },
  });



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
                  {getAllStatuses().map(status => (
                    <SelectItem key={status} value={status}>
                      {getStatusLabel(status)}
                    </SelectItem>
                  ))}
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
                            key={`status-${project.id}-${project.status}`}
                            value={project.status} 
                            onValueChange={(newStatus) => handleStatusChange(project.id, newStatus)}
                            disabled={updateStatusMutation.isPending}
                          >
                            <SelectTrigger className="w-auto min-w-[160px] border-none shadow-none p-0 h-auto focus:ring-0 focus:ring-offset-0">
                              <Badge className={getStatusColor(project.status)}>
                                {getStatusLabel(project.status)}
                              </Badge>
                            </SelectTrigger>
                            <SelectContent>
                              {getAllStatuses().map(status => (
                                <SelectItem key={status} value={status}>
                                  <Badge className={getStatusColor(status)}>
                                    {getStatusLabel(status)}
                                  </Badge>
                                </SelectItem>
                              ))}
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
