import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Link } from "wouter";
import { 
  Building, 
  Mail, 
  Phone, 
  MapPin, 
  MoreVertical, 
  Edit, 
  Trash2, 
  ExternalLink,
  User
} from "lucide-react";
import type { Client } from "@shared/schema";
import { permissionManager, Permission } from "@/lib/permissions";

interface MobileClientCardProps {
  client: Client;
  onEdit?: (client: Client) => void;
  onDelete?: (client: Client) => void;
}

const getCategoryColor = (category: string) => {
  switch (category) {
    case 'general_contractor':
      return 'bg-blue-100 text-blue-800 border-blue-200';
    case 'property_manager':
      return 'bg-green-100 text-green-800 border-green-200';
    case 'end_user':
      return 'bg-purple-100 text-purple-800 border-purple-200';
    default:
      return 'bg-gray-100 text-gray-800 border-gray-200';
  }
};

const getCategoryLabel = (category: string) => {
  switch (category) {
    case 'general_contractor':
      return 'General Contractor';
    case 'property_manager':
      return 'Property Manager';
    case 'end_user':
      return 'End User';
    default:
      return category;
  }
};

export function MobileClientCard({ client, onEdit, onDelete }: MobileClientCardProps) {
  const canDelete = permissionManager.hasPermission(Permission.DELETE_CLIENTS);

  return (
    <Card className="mb-3 hover:shadow-md transition-shadow">
      <CardContent className="p-4">
        <div className="flex items-start justify-between mb-3">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1">
              <Building className="h-4 w-4 text-gray-500 flex-shrink-0" />
              <h3 className="font-semibold text-base truncate">{client.name}</h3>
            </div>
            <Badge className={`${getCategoryColor(client.category)} text-xs`}>
              {getCategoryLabel(client.category)}
            </Badge>
          </div>
          
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                <MoreVertical className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem asChild>
                <Link href={`/client/${client.id}`} className="flex items-center">
                  <ExternalLink className="mr-2 h-4 w-4" />
                  View Details
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => onEdit?.(client)}>
                <Edit className="mr-2 h-4 w-4" />
                Edit
              </DropdownMenuItem>
              {canDelete && (
                <DropdownMenuItem 
                  onClick={() => onDelete?.(client)}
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
          {client.contactPerson && (
            <div className="flex items-center gap-2 text-sm">
              <User className="h-4 w-4 text-gray-400 flex-shrink-0" />
              <span className="truncate">{client.contactPerson}</span>
            </div>
          )}
          
          {client.email && (
            <div className="flex items-center gap-2 text-sm">
              <Mail className="h-4 w-4 text-gray-400 flex-shrink-0" />
              <a 
                href={`mailto:${client.email}`}
                className="text-blue-600 hover:text-blue-800 truncate"
              >
                {client.email}
              </a>
            </div>
          )}
          
          {client.phone && (
            <div className="flex items-center gap-2 text-sm">
              <Phone className="h-4 w-4 text-gray-400 flex-shrink-0" />
              <a 
                href={`tel:${client.phone}`}
                className="text-blue-600 hover:text-blue-800 truncate"
              >
                {client.phone}
              </a>
            </div>
          )}
          
          {client.address && (
            <div className="flex items-start gap-2 text-sm">
              <MapPin className="h-4 w-4 text-gray-400 flex-shrink-0 mt-0.5" />
              <span className="text-gray-600 break-words">{client.address}</span>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}