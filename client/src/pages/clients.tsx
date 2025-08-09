import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Plus, Search, Users, Edit, Trash2, Phone, Mail, MapPin, Eye, MessageSquare } from "lucide-react";
import { Link } from "wouter";
import ClientForm from "@/components/client-form";
import { MobileTable, MobileRow, MobileField } from "@/components/MobileTable";
import { MobileHeader } from "@/components/mobile/MobileHeader";
import { useIsMobile } from "@/hooks/use-mobile";
import { MobileClientCard } from "@/components/mobile/MobileClientCard";
import { Client } from "@shared/schema";
import { apiRequest } from "@/lib/queryClient";
import { queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { undoManager, type UndoAction } from "@/lib/undoManager";
import { permissionManager, Permission } from "@/lib/permissions";
import { logClientAction, AuditAction } from "@/lib/auditLogger";

export default function Clients() {
  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingClient, setEditingClient] = useState<Client | null>(null);
  const isMobile = useIsMobile();
  const { toast } = useToast();

  const { data: clients = [], isLoading } = useQuery<Client[]>({
    queryKey: ["/api/clients", searchQuery, categoryFilter],
    queryFn: () => {
      const params = new URLSearchParams();
      if (searchQuery) {
        params.append("search", searchQuery);
      }
      if (categoryFilter && categoryFilter !== "all") {
        params.append("category", categoryFilter);
      }
      const url = `/api/clients${params.toString() ? `?${params.toString()}` : ''}`;
      return fetch(url).then(res => res.json());
    },
  });

  const deleteClientMutation = useMutation({
    mutationFn: async (id: string) => {
      await apiRequest("DELETE", `/api/clients/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/clients"] });
      toast({
        title: "Success",
        description: "Client deleted successfully",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to delete client",
        variant: "destructive",
      });
    },
  });

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'general_contractor':
        return 'bg-blue-100 text-blue-800';
      case 'property_manager':
        return 'bg-green-100 text-green-800';
      case 'end_user':
        return 'bg-yellow-100 text-yellow-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getCategoryLabel = (category: string) => {
    return category.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
  };

  const handleEdit = (client: Client) => {
    setEditingClient(client);
    setDialogOpen(true);
  };

  const handleDelete = async (client: Client) => {
    // Check permissions first
    if (!permissionManager.hasPermission(Permission.DELETE_CLIENTS)) {
      toast({
        title: "Access Denied",
        description: "You don't have permission to delete clients. Contact your manager.",
        variant: "destructive",
      });
      return;
    }

    try {
      // First get the client data for undo
      const clientToDelete = client;
      
      // Log the deletion attempt
      await logClientAction(AuditAction.DELETE, client.id, client.name, {
        category: client.category,
        contactPerson: client.contactPerson,
        email: client.email,
      });
      
      // Perform the deletion
      await deleteClientMutation.mutateAsync(client.id);
      
      // Register undo action
      const undoAction: UndoAction = {
        type: 'delete',
        entityType: 'client',
        entityId: client.id,
        entityData: clientToDelete,
        undoEndpoint: '/api/clients',
        undoData: {
          id: clientToDelete.id,
          name: clientToDelete.name,
          category: clientToDelete.category,
          email: clientToDelete.email,
          phone: clientToDelete.phone,
          address: clientToDelete.address,
          contactPerson: clientToDelete.contactPerson,
          notes: clientToDelete.notes,
        }
      };
      
      const actionId = undoManager.registerUndo(undoAction);
      
      // Show undo toast
      toast({
        title: "Client deleted",
        description: `${clientToDelete.name} has been removed`,
        action: (
          <Button
            variant="outline" 
            size="sm"
            onClick={async () => {
              const success = await undoManager.executeUndo(actionId);
              if (success) {
                queryClient.invalidateQueries({ queryKey: ["/api/clients"] });
                queryClient.invalidateQueries({ queryKey: ["/api/dashboard/metrics"] });
                toast({
                  title: "Client restored",
                  description: `${clientToDelete.name} has been restored`,
                });
              } else {
                toast({
                  title: "Undo failed",
                  description: "Could not restore the client",
                  variant: "destructive",
                });
              }
            }}
          >
            Undo
          </Button>
        ),
      });
      
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to delete client",
        variant: "destructive",
      });
    }
  };

  const handleDialogClose = () => {
    setDialogOpen(false);
    setEditingClient(null);
    // Force refresh of clients list
    queryClient.invalidateQueries({ queryKey: ["/api/clients"] });
  };

  const filteredClients = clients.filter((client: Client) => {
    const matchesSearch = !searchQuery || 
      client.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      client.contactPerson?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      client.email?.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesCategory = !categoryFilter || categoryFilter === "all" || client.category === categoryFilter;
    
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="py-6">
      <MobileHeader title="Clients" showBack={true} showSearch={true} showGlobalSearch={true} />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-8">
        {/* Page Header */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div className="flex-1 min-w-0">
            <h2 className="text-xl md:text-2xl lg:text-3xl font-bold leading-7 text-gray-900 truncate">
              Clients
            </h2>
            <p className="mt-1 text-xs md:text-sm text-gray-500">
              Manage your client relationships and contact information.
            </p>
          </div>
          <div className="flex">
            <Button onClick={() => {
              setEditingClient(null);
              setDialogOpen(true);
            }} className="w-full md:w-auto">
              <Plus className="mr-2 h-4 w-4" />
              Add Client
            </Button>
            
            <Dialog open={dialogOpen} onOpenChange={handleDialogClose}>
              <DialogContent className="sm:max-w-[600px] w-[95vw] max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle>{editingClient ? 'Edit Client' : 'Add New Client'}</DialogTitle>
                </DialogHeader>
                <ClientForm
                  client={editingClient}
                  onSuccess={handleDialogClose}
                />
              </DialogContent>
            </Dialog>
          </div>
        </div>

        {/* Search and Filters */}
        <Card className="mt-8">
          <CardHeader>
            <CardTitle className="flex items-center">
              <Search className="mr-2 h-5 w-5" />
              Search & Filter
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
              <div className="relative">
                <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                <Input
                  placeholder="Search clients..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>
              <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                <SelectTrigger>
                  <SelectValue placeholder="All Categories" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Categories</SelectItem>
                  <SelectItem value="general_contractor">General Contractors</SelectItem>
                  <SelectItem value="property_manager">Property Managers</SelectItem>
                  <SelectItem value="end_user">End Users</SelectItem>
                </SelectContent>
              </Select>
              <Button variant="outline" onClick={() => {
                setSearchQuery("");
                setCategoryFilter("all");
              }}>
                Clear Filters
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Clients List */}
        <Card className="mt-8">
          <CardHeader>
            <CardTitle className="flex items-center">
              <Users className="mr-2 h-5 w-5" />
              Client Directory ({filteredClients.length})
            </CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="text-center py-8">Loading clients...</div>
            ) : filteredClients.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                {clients.length === 0 ? "No clients found. Add your first client to get started." : "No clients match your search criteria."}
              </div>
            ) : isMobile ? (
              /* Mobile: Card Layout */
              <div className="space-y-3">
                {filteredClients.map((client: Client) => (
                  <MobileClientCard
                    key={client.id}
                    client={client}
                    onEdit={(client) => {
                      setEditingClient(client);
                      setDialogOpen(true);
                    }}
                    onDelete={handleDeleteClient}
                  />
                ))}
              </div>
            ) : (
              /* Desktop: Table Layout */
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Name</TableHead>
                      <TableHead>Category</TableHead>
                      <TableHead>Contact Person</TableHead>
                      <TableHead>Contact Info</TableHead>
                      <TableHead>Location</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredClients.map((client: Client) => (
                      <TableRow key={client.id}>
                        <TableCell className="font-medium">{client.name}</TableCell>
                        <TableCell>
                          <Badge className={getCategoryColor(client.category)}>
                            {getCategoryLabel(client.category)}
                          </Badge>
                        </TableCell>
                        <TableCell>{client.contactPerson || '-'}</TableCell>
                        <TableCell>
                          <div className="space-y-1">
                            {client.email && (
                              <div className="flex items-center text-sm">
                                <Mail className="mr-1 h-3 w-3" />
                                {client.email}
                              </div>
                            )}
                            {client.phone && (
                              <div className="flex items-center text-sm">
                                <Phone className="mr-1 h-3 w-3" />
                                {client.phone}
                              </div>
                            )}
                          </div>
                        </TableCell>
                        <TableCell>
                          {client.address && (
                            <div className="flex items-center text-sm">
                              <MapPin className="mr-1 h-3 w-3" />
                              {client.address}
                            </div>
                          )}
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex justify-end space-x-2">
                            <Link href={`/client/${client.id}`}>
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
                              onClick={() => handleEdit(client)}
                            >
                              <Edit className="h-4 w-4" />
                            </Button>
                            {permissionManager.hasPermission(Permission.DELETE_CLIENTS) && (
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => handleDelete(client)}
                                disabled={deleteClientMutation.isPending}
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            )}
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
