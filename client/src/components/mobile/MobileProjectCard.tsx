import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Link } from "wouter";
import { 
  Briefcase, 
  Building, 
  Calendar, 
  DollarSign, 
  MoreVertical, 
  Edit, 
  Trash2, 
  ExternalLink
} from "lucide-react";
import type { Project } from "@shared/schema";
import { permissionManager, Permission } from "@/lib/permissions";
import { getStatusColor, getStatusLabel } from "@/lib/statusUtils";

interface MobileProjectCardProps {
  project: Project & { client: { name: string; company: string } };
  onEdit?: (project: Project) => void;
  onDelete?: (project: Project) => void;
}

export function MobileProjectCard({ project, onEdit, onDelete }: MobileProjectCardProps) {
  const canDelete = permissionManager.hasPermission(Permission.DELETE_PROJECTS);

  const formatCurrency = (value: string | null) => {
    if (!value) return 'N/A';
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(parseFloat(value));
  };

  const formatDate = (dateStr: string | null) => {
    if (!dateStr) return 'Not set';
    return new Date(dateStr).toLocaleDateString();
  };

  return (
    <Card className="mb-3 hover:shadow-md transition-shadow">
      <CardContent className="p-4">
        <div className="flex items-start justify-between mb-3">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1">
              <Briefcase className="h-4 w-4 text-gray-500 flex-shrink-0" />
              <h3 className="font-semibold text-base truncate">{project.name}</h3>
            </div>
            <div className="flex items-center gap-2 mb-2">
              <Badge className={`${getStatusColor(project.status)} text-xs`}>
                {getStatusLabel(project.status)}
              </Badge>
              <Badge variant="outline" className="text-xs">
                <DollarSign className="h-3 w-3 mr-1" />
                {formatCurrency(project.estimatedValue)}
              </Badge>
            </div>
          </div>
          
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                <MoreVertical className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem asChild>
                <Link href={`/projects/${project.id}`} className="flex items-center">
                  <ExternalLink className="mr-2 h-4 w-4" />
                  View Details
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => onEdit?.(project)}>
                <Edit className="mr-2 h-4 w-4" />
                Edit
              </DropdownMenuItem>
              {canDelete && (
                <DropdownMenuItem 
                  onClick={() => onDelete?.(project)}
                  className="text-red-600 focus:text-red-600"
                >
                  <Trash2 className="mr-2 h-4 w-4" />
                  Delete
                </DropdownMenuItem>
              )}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        <div className="space-y-2">
          <div className="flex items-center gap-2 text-sm">
            <Building className="h-4 w-4 text-gray-400 flex-shrink-0" />
            <span className="truncate">
              {project.client.name}
              {project.client.company && project.client.company !== project.client.name && (
                <span className="text-gray-500"> • {project.client.company}</span>
              )}
            </span>
          </div>
          
          {project.startDate && (
            <div className="flex items-center gap-2 text-sm">
              <Calendar className="h-4 w-4 text-gray-400 flex-shrink-0" />
              <span className="text-gray-600">
                Start: {formatDate(project.startDate)}
                {project.endDate && (
                  <span> → {formatDate(project.endDate)}</span>
                )}
              </span>
            </div>
          )}
          
          {project.description && (
            <div className="text-sm text-gray-600 mt-2 line-clamp-2">
              {project.description}
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}