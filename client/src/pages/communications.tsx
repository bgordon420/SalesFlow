import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Plus, MessageSquare, Phone, Mail, Users, FileText, Calendar, Filter, Gift, Edit, Trash2, ChevronDown, ChevronRight } from "lucide-react";
import CommunicationForm from "@/components/communication-form";
import { MobileHeader } from "@/components/mobile/MobileHeader";
import { CommunicationWithClient, Client } from "@shared/schema";
import { apiRequest } from "@/lib/queryClient";
import { queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

export default function Communications() {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [editingCommunication, setEditingCommunication] = useState<CommunicationWithClient | null>(null);
  const [clientFilter, setClientFilter] = useState("all");
  const [expandedRows, setExpandedRows] = useState<Set<string>>(new Set());
  const { toast } = useToast();

  const { data: communications = [], isLoading } = useQuery<CommunicationWithClient[]>({
    queryKey: ["/api/communications"],
  });

  const { data: clients = [] } = useQuery<Client[]>({
    queryKey: ["/api/clients"],
  });

  const deleteCommunicationMutation = useMutation({
    mutationFn: async (id: string) => {
      await apiRequest("DELETE", `/api/communications/${id}`);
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

  const handleEdit = (communication: CommunicationWithClient) => {
    const editData = {
      clientId: communication.clientId,
      projectId: communication.projectId || "none",
      type: communication.type,
      subject: communication.subject,
      content: communication.content,
      giftType: communication.giftType || "",
      expense: communication.expense || "",
      expectedOutcome: communication.expectedOutcome || "",
      actualOutcome: communication.actualOutcome || "",
      roiNotes: communication.roiNotes || "",
    };
    setEditingCommunication(communication);
    setEditDialogOpen(true);
  };

  const handleEditSuccess = () => {
    setEditDialogOpen(false);
    setEditingCommunication(null);
  };

  const toggleRowExpansion = (communicationId: string) => {
    const newExpandedRows = new Set(expandedRows);
    if (newExpandedRows.has(communicationId)) {
      newExpandedRows.delete(communicationId);
    } else {
      newExpandedRows.add(communicationId);
    }
    setExpandedRows(newExpandedRows);
  };



  const handleDialogClose = () => {
    setDialogOpen(false);
  };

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
      case 'gift_interaction':
        return <Gift className="h-4 w-4" />;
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
      case 'gift_interaction':
        return 'bg-orange-100 text-orange-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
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

  const filteredCommunications = communications.filter((communication: CommunicationWithClient) => {
    return !clientFilter || clientFilter === "all" || communication.clientId === clientFilter;
  });

  return (
    <div className="py-6">
      <MobileHeader title="Communications" showBack={true} />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-8">
        {/* Page Header */}
        <div className="md:flex md:items-center md:justify-between">
          <div className="flex-1 min-w-0">
            <h2 className="text-2xl font-bold leading-7 text-gray-900 sm:text-3xl sm:truncate">
              Communications
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              Track all client interactions and communication history.
            </p>
          </div>
          <div className="mt-4 flex md:mt-0 md:ml-4">
            <Button onClick={() => setDialogOpen(true)}>
              <Plus className="mr-2 h-4 w-4" />
              Log Communication
            </Button>
            
            <Dialog open={dialogOpen} onOpenChange={handleDialogClose}>
              <DialogContent className="sm:max-w-[600px]">
                <DialogHeader>
                  <DialogTitle>Log New Communication</DialogTitle>
                </DialogHeader>
                <CommunicationForm onSuccess={handleDialogClose} />
              </DialogContent>
            </Dialog>

            {/* Edit Dialog */}
            <Dialog open={editDialogOpen} onOpenChange={setEditDialogOpen}>
              <DialogContent className="sm:max-w-[600px]">
                <DialogHeader>
                  <DialogTitle>Edit Communication</DialogTitle>
                </DialogHeader>
                {editingCommunication && (
                  <CommunicationForm 
                    onSuccess={handleEditSuccess}
                    communicationId={editingCommunication.id}
                    initialData={{
                      clientId: editingCommunication.clientId,
                      projectId: editingCommunication.projectId || "none",
                      type: editingCommunication.type,
                      subject: editingCommunication.subject,
                      content: editingCommunication.content,
                      giftType: editingCommunication.giftType || "",
                      expense: editingCommunication.expense || "",
                      expectedOutcome: editingCommunication.expectedOutcome || "",
                      actualOutcome: editingCommunication.actualOutcome || "",
                      roiNotes: editingCommunication.roiNotes || "",
                    }}
                  />
                )}
              </DialogContent>
            </Dialog>
          </div>
        </div>

        {/* Filter Section */}
        <Card className="mt-8">
          <CardHeader>
            <CardTitle className="flex items-center">
              <Filter className="mr-2 h-5 w-5" />
              Filter Communications
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
              <Select value={clientFilter} onValueChange={setClientFilter}>
                <SelectTrigger>
                  <SelectValue placeholder="All Clients" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Clients</SelectItem>
                  {clients.map((client: Client) => (
                    <SelectItem key={client.id} value={client.id}>
                      {client.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Button variant="outline" onClick={() => setClientFilter("all")}>
                Clear Filter
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Communications List */}
        <Card className="mt-8">
          <CardHeader>
            <CardTitle className="flex items-center">
              <MessageSquare className="mr-2 h-5 w-5" />
              Communication History ({filteredCommunications.length})
            </CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="text-center py-8">Loading communications...</div>
            ) : filteredCommunications.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                {communications.length === 0 
                  ? "No communications found. Log your first client interaction to get started."
                  : "No communications match your filter criteria."
                }
              </div>
            ) : (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-12"></TableHead>
                      <TableHead>Type</TableHead>
                      <TableHead>Subject</TableHead>
                      <TableHead>Client</TableHead>
                      <TableHead>Project</TableHead>
                      <TableHead>Date</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredCommunications.map((communication: CommunicationWithClient) => {
                      const isExpanded = expandedRows.has(communication.id);
                      return (
                        <>
                          <TableRow key={communication.id} className="cursor-pointer hover:bg-gray-50">
                            <TableCell>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => toggleRowExpansion(communication.id)}
                                className="h-8 w-8 p-0"
                              >
                                {isExpanded ? (
                                  <ChevronDown className="h-4 w-4" />
                                ) : (
                                  <ChevronRight className="h-4 w-4" />
                                )}
                              </Button>
                            </TableCell>
                            <TableCell>
                              <Badge className={getTypeColor(communication.type)}>
                                <div className="flex items-center space-x-1">
                                  {getTypeIcon(communication.type)}
                                  <span className="ml-1">
                                    {communication.type === 'gift_interaction' ? 'Gift' : communication.type.charAt(0).toUpperCase() + communication.type.slice(1)}
                                  </span>
                                </div>
                              </Badge>
                            </TableCell>
                            <TableCell 
                              className="font-medium cursor-pointer"
                              onClick={() => toggleRowExpansion(communication.id)}
                            >
                              <div className="truncate max-w-xs" title={communication.subject}>
                                {communication.subject}
                              </div>
                            </TableCell>
                            <TableCell>{communication.client.name}</TableCell>
                            <TableCell>
                              {communication.project ? communication.project.name : '-'}
                            </TableCell>
                            <TableCell>
                              <div className="flex items-center text-sm">
                                <Calendar className="mr-1 h-3 w-3" />
                                {formatDate(communication.createdAt)}
                              </div>
                            </TableCell>
                            <TableCell className="text-right">
                              <div className="flex items-center justify-end gap-2">
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => handleEdit(communication)}
                                  className="h-8 w-8 p-0"
                                >
                                  <Edit className="h-4 w-4" />
                                </Button>
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => handleDelete(communication.id)}
                                  disabled={deleteCommunicationMutation.isPending}
                                  className="h-8 w-8 p-0"
                                >
                                  <Trash2 className="h-4 w-4" />
                                </Button>
                              </div>
                            </TableCell>
                          </TableRow>
                          {isExpanded && (
                            <TableRow key={`${communication.id}-expanded`}>
                              <TableCell colSpan={7} className="bg-gray-50 border-t-0">
                                <div className="py-4 space-y-4">
                                  <div>
                                    <h4 className="font-semibold text-sm text-gray-700 mb-2">Content:</h4>
                                    <p className="text-sm text-gray-900 whitespace-pre-wrap">{communication.content}</p>
                                  </div>
                                  
                                  {communication.type === 'gift_interaction' && (
                                    <div className="border-t pt-4">
                                      <h4 className="font-semibold text-sm text-gray-700 mb-3">Gift Interaction Details:</h4>
                                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                                        {communication.giftType && (
                                          <div>
                                            <span className="font-medium text-gray-600">Gift Type:</span>
                                            <p className="mt-1">{communication.giftType.replace(/_/g, ' ')}</p>
                                          </div>
                                        )}
                                        {communication.expense && (
                                          <div>
                                            <span className="font-medium text-gray-600">Expense:</span>
                                            <p className="mt-1 font-semibold text-green-600">
                                              ${parseFloat(communication.expense).toFixed(2)}
                                            </p>
                                          </div>
                                        )}
                                        {communication.expectedOutcome && (
                                          <div className="md:col-span-2">
                                            <span className="font-medium text-gray-600">Expected Outcome:</span>
                                            <p className="mt-1">{communication.expectedOutcome}</p>
                                          </div>
                                        )}
                                        {communication.actualOutcome && (
                                          <div className="md:col-span-2">
                                            <span className="font-medium text-gray-600">Actual Outcome:</span>
                                            <p className="mt-1">{communication.actualOutcome}</p>
                                          </div>
                                        )}
                                        {communication.roiNotes && (
                                          <div className="md:col-span-2">
                                            <span className="font-medium text-gray-600">ROI Notes:</span>
                                            <p className="mt-1">{communication.roiNotes}</p>
                                          </div>
                                        )}
                                      </div>
                                    </div>
                                  )}
                                </div>
                              </TableCell>
                            </TableRow>
                          )}
                        </>
                      );
                    })}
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
