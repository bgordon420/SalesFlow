import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useParams, Link } from "wouter";
import { MobileHeader } from "@/components/mobile/MobileHeader";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ArrowLeft, User, Phone, Mail, MapPin, MessageSquare, Plus, Calendar, FileText, Users, Edit, Trash2, NotebookPen, Bell, Settings } from "lucide-react";
import CommunicationForm from "@/components/communication-form";
import { ClientNotes } from "@/components/client-notes";
import { FollowUpReminders } from "@/components/follow-up-reminders";
import { ClientPreferences } from "@/components/client-preferences";
import { Client, CommunicationWithClient } from "@shared/schema";
import { apiRequest } from "@/lib/queryClient";
import { queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

export default function ClientDetail() {
  const { id } = useParams();
  const [dialogOpen, setDialogOpen] = useState(false);
  const { toast } = useToast();

  const { data: client, isLoading: clientLoading } = useQuery<Client>({
    queryKey: ["/api/clients", id],
    queryFn: () => fetch(`/api/clients/${id}`).then(res => res.json()),
  });

  const { data: communications = [], isLoading: communicationsLoading } = useQuery<CommunicationWithClient[]>({
    queryKey: ["/api/communications", "client", id],
    queryFn: () => fetch(`/api/communications?clientId=${id}`).then(res => res.json()),
  });

  const deleteCommunicationMutation = useMutation({
    mutationFn: async (commId: string) => {
      await apiRequest("DELETE", `/api/communications/${commId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/communications"] });
      toast({
        title: "Success",
        description: "Communication deleted successfully",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to delete communication",
        variant: "destructive",
      });
    },
  });

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'call':
        return <Phone className="h-4 w-4" />;
      case 'email':
        return <Mail className="h-4 w-4" />;
      case 'meeting':
        return <Users className="h-4 w-4" />;
      case 'note':
        return <FileText className="h-4 w-4" />;
      default:
        return <MessageSquare className="h-4 w-4" />;
    }
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'call':
        return 'bg-blue-100 text-blue-800';
      case 'email':
        return 'bg-purple-100 text-purple-800';
      case 'meeting':
        return 'bg-green-100 text-green-800';
      case 'note':
        return 'bg-gray-100 text-gray-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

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

  const formatDate = (date: Date) => {
    return new Date(date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const handleDelete = (commId: string) => {
    if (confirm("Are you sure you want to delete this communication?")) {
      deleteCommunicationMutation.mutate(commId);
    }
  };

  const handleDialogClose = () => {
    setDialogOpen(false);
    queryClient.invalidateQueries({ queryKey: ["/api/communications"] });
  };

  if (clientLoading) {
    return (
      <div className="py-6">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-8">
          <div className="text-center py-8">Loading client details...</div>
        </div>
      </div>
    );
  }

  if (!client) {
    return (
      <div className="py-6">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-8">
          <div className="text-center py-8">
            <p>Client not found</p>
            <Link href="/clients">
              <Button className="mt-4">
                <ArrowLeft className="mr-2 h-4 w-4" />
                Back to Clients
              </Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="py-6">
      <MobileHeader title={client?.name || "Client Details"} showBack={true} />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-8">
        {/* Header */}
        <div className="flex items-center mb-8">
          <Link href="/clients">
            <Button variant="outline" size="sm" className="mr-4">
              <ArrowLeft className="h-4 w-4" />
            </Button>
          </Link>
          <div className="flex-1">
            <h1 className="text-3xl font-bold text-gray-900">{client.name}</h1>
            <p className="text-gray-600">Client Details & Communication History</p>
          </div>
        </div>

        {/* Client Information */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="flex items-center">
              <User className="mr-2 h-5 w-5" />
              Client Information
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <div>
                  <h3 className="font-medium text-gray-900">Category</h3>
                  <Badge className={getCategoryColor(client.category)}>
                    {getCategoryLabel(client.category)}
                  </Badge>
                </div>
                {client.contactPerson && (
                  <div>
                    <h3 className="font-medium text-gray-900">Contact Person</h3>
                    <p className="text-gray-600">{client.contactPerson}</p>
                  </div>
                )}
                {client.notes && (
                  <div>
                    <h3 className="font-medium text-gray-900">Notes</h3>
                    <p className="text-gray-600">{client.notes}</p>
                  </div>
                )}
              </div>
              <div className="space-y-4">
                {client.email && (
                  <div className="flex items-center">
                    <Mail className="mr-2 h-4 w-4 text-gray-400" />
                    <span className="text-gray-600">{client.email}</span>
                  </div>
                )}
                {client.phone && (
                  <div className="flex items-center">
                    <Phone className="mr-2 h-4 w-4 text-gray-400" />
                    <span className="text-gray-600">{client.phone}</span>
                  </div>
                )}
                {client.address && (
                  <div className="flex items-start">
                    <MapPin className="mr-2 h-4 w-4 text-gray-400 mt-0.5" />
                    <span className="text-gray-600">{client.address}</span>
                  </div>
                )}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Client Relationship Management Tabs */}
        <Tabs defaultValue="communications" className="space-y-6">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="communications" className="flex items-center gap-2">
              <MessageSquare className="h-4 w-4" />
              Communications
            </TabsTrigger>
            <TabsTrigger value="notes" className="flex items-center gap-2">
              <NotebookPen className="h-4 w-4" />
              Notes
            </TabsTrigger>
            <TabsTrigger value="reminders" className="flex items-center gap-2">
              <Bell className="h-4 w-4" />
              Reminders
            </TabsTrigger>
            <TabsTrigger value="preferences" className="flex items-center gap-2">
              <Settings className="h-4 w-4" />
              Preferences
            </TabsTrigger>
          </TabsList>

          <TabsContent value="communications">
            <Card>
              <CardHeader>
                <div className="flex justify-between items-center">
                  <CardTitle className="flex items-center">
                    <MessageSquare className="mr-2 h-5 w-5" />
                    Communication History ({communications.length})
                  </CardTitle>
                  <Button onClick={() => setDialogOpen(true)}>
                    <Plus className="mr-2 h-4 w-4" />
                    Log Communication
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                {communicationsLoading ? (
                  <div className="text-center py-8">Loading communications...</div>
                ) : communications.length === 0 ? (
                  <div className="text-center py-8 text-gray-500">
                    No communications recorded for this client yet. Log your first interaction!
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Type</TableHead>
                          <TableHead>Subject</TableHead>
                          <TableHead>Project</TableHead>
                          <TableHead>Date</TableHead>
                          <TableHead>Content</TableHead>
                          <TableHead className="text-right">Actions</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {communications.map((communication) => (
                          <TableRow key={communication.id}>
                            <TableCell>
                              <Badge className={getTypeColor(communication.type)}>
                                <div className="flex items-center space-x-1">
                                  {getTypeIcon(communication.type)}
                                  <span className="ml-1">
                                    {communication.type.charAt(0).toUpperCase() + communication.type.slice(1)}
                                  </span>
                                </div>
                              </Badge>
                            </TableCell>
                            <TableCell className="font-medium">{communication.subject}</TableCell>
                            <TableCell>
                              {communication.project ? communication.project.name : '-'}
                            </TableCell>
                            <TableCell>
                              <div className="flex items-center text-sm">
                                <Calendar className="mr-1 h-3 w-3" />
                                {formatDate(communication.createdAt)}
                              </div>
                            </TableCell>
                            <TableCell className="max-w-xs">
                              <p className="text-sm text-gray-600 truncate">
                                {communication.content}
                              </p>
                            </TableCell>
                            <TableCell className="text-right">
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => handleDelete(communication.id)}
                                disabled={deleteCommunicationMutation.isPending}
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="notes">
            <ClientNotes clientId={client.id} />
          </TabsContent>

          <TabsContent value="reminders">
            <FollowUpReminders />
          </TabsContent>

          <TabsContent value="preferences">
            <ClientPreferences clientId={client.id} />
          </TabsContent>
        </Tabs>

        {/* Communication Dialog */}
        <Dialog open={dialogOpen} onOpenChange={handleDialogClose}>
          <DialogContent className="sm:max-w-[600px]">
            <DialogHeader>
              <DialogTitle>Log New Communication</DialogTitle>
            </DialogHeader>
            <CommunicationForm
              defaultClientId={client.id}
              onSuccess={handleDialogClose}
            />
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}