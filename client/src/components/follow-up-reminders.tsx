import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { formatDistanceToNow, format } from "date-fns";
import { Plus, Clock, CheckCircle2, AlertCircle, Edit, Trash2, Calendar } from "lucide-react";
import type { FollowUpReminderWithDetails, InsertFollowUpReminder, Client, Project } from "@shared/schema";

const getPriorityColor = (priority: string) => {
  switch (priority) {
    case 'urgent': return 'bg-red-100 text-red-800 border-red-200';
    case 'high': return 'bg-orange-100 text-orange-800 border-orange-200';
    case 'medium': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
    case 'low': return 'bg-green-100 text-green-800 border-green-200';
    default: return 'bg-gray-100 text-gray-800 border-gray-200';
  }
};

const getPriorityIcon = (priority: string) => {
  switch (priority) {
    case 'urgent': return <AlertCircle className="h-4 w-4 text-red-500" />;
    case 'high': return <AlertCircle className="h-4 w-4 text-orange-500" />;
    default: return <Clock className="h-4 w-4 text-gray-500" />;
  }
};

export function FollowUpReminders() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [editingReminder, setEditingReminder] = useState<FollowUpReminderWithDetails | null>(null);
  const [showUpcoming, setShowUpcoming] = useState(false);

  const { data: reminders = [], isLoading } = useQuery({
    queryKey: ["/api/reminders", { upcoming: showUpcoming }],
    queryFn: () => apiRequest(`/api/reminders?upcoming=${showUpcoming}`),
  });

  const { data: clients = [] } = useQuery({
    queryKey: ["/api/clients"],
  });

  const { data: projects = [] } = useQuery({
    queryKey: ["/api/projects"],
  });

  const createReminderMutation = useMutation({
    mutationFn: async (data: Omit<InsertFollowUpReminder, 'userId'>) => {
      return apiRequest("/api/reminders", {
        method: "POST",
        body: JSON.stringify(data),
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/reminders"] });
      setIsAddDialogOpen(false);
      toast({ title: "Reminder created successfully" });
    },
    onError: () => {
      toast({ title: "Failed to create reminder", variant: "destructive" });
    },
  });

  const updateReminderMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: Partial<InsertFollowUpReminder> }) => {
      return apiRequest(`/api/reminders/${id}`, {
        method: "PUT",
        body: JSON.stringify(data),
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/reminders"] });
      setEditingReminder(null);
      toast({ title: "Reminder updated successfully" });
    },
    onError: () => {
      toast({ title: "Failed to update reminder", variant: "destructive" });
    },
  });

  const completeReminderMutation = useMutation({
    mutationFn: async (id: string) => {
      return apiRequest(`/api/reminders/${id}/complete`, {
        method: "POST",
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/reminders"] });
      toast({ title: "Reminder completed" });
    },
    onError: () => {
      toast({ title: "Failed to complete reminder", variant: "destructive" });
    },
  });

  const deleteReminderMutation = useMutation({
    mutationFn: async (id: string) => {
      return apiRequest(`/api/reminders/${id}`, {
        method: "DELETE",
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/reminders"] });
      toast({ title: "Reminder deleted successfully" });
    },
    onError: () => {
      toast({ title: "Failed to delete reminder", variant: "destructive" });
    },
  });

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    
    const data = {
      title: formData.get("title") as string,
      description: formData.get("description") as string,
      clientId: formData.get("clientId") as string,
      projectId: formData.get("projectId") as string || null,
      dueDate: new Date(formData.get("dueDate") as string),
      priority: formData.get("priority") as string,
      type: formData.get("type") as string,
    };

    if (editingReminder) {
      updateReminderMutation.mutate({ id: editingReminder.id, data });
    } else {
      createReminderMutation.mutate(data);
    }
  };

  const isPending = createReminderMutation.isPending || updateReminderMutation.isPending;

  if (isLoading) {
    return <div>Loading reminders...</div>;
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <h3 className="text-lg font-semibold">Follow-up Reminders</h3>
          <div className="flex items-center gap-2">
            <Button
              variant={!showUpcoming ? "default" : "outline"}
              size="sm"
              onClick={() => setShowUpcoming(false)}
            >
              All Reminders
            </Button>
            <Button
              variant={showUpcoming ? "default" : "outline"}
              size="sm"
              onClick={() => setShowUpcoming(true)}
            >
              Upcoming
            </Button>
          </div>
        </div>
        <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
          <DialogTrigger asChild>
            <Button size="sm">
              <Plus className="mr-2 h-4 w-4" />
              Add Reminder
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[600px]">
            <form onSubmit={handleSubmit}>
              <DialogHeader>
                <DialogTitle>Add Follow-up Reminder</DialogTitle>
                <DialogDescription>
                  Create a reminder to follow up with a client
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4 py-4">
                <div className="space-y-2">
                  <Label htmlFor="title">Title</Label>
                  <Input
                    id="title"
                    name="title"
                    placeholder="Follow up on proposal"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="description">Description</Label>
                  <Textarea
                    id="description"
                    name="description"
                    placeholder="Details about the follow-up..."
                    rows={3}
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="clientId">Client</Label>
                    <Select name="clientId" required>
                      <SelectTrigger>
                        <SelectValue placeholder="Select client" />
                      </SelectTrigger>
                      <SelectContent>
                        {clients.map((client: Client) => (
                          <SelectItem key={client.id} value={client.id}>
                            {client.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="projectId">Project (Optional)</Label>
                    <Select name="projectId">
                      <SelectTrigger>
                        <SelectValue placeholder="Select project" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="">No project</SelectItem>
                        {projects.map((project: Project) => (
                          <SelectItem key={project.id} value={project.id}>
                            {project.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="dueDate">Due Date</Label>
                    <Input
                      id="dueDate"
                      name="dueDate"
                      type="datetime-local"
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="priority">Priority</Label>
                    <Select name="priority" defaultValue="medium">
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="urgent">Urgent</SelectItem>
                        <SelectItem value="high">High</SelectItem>
                        <SelectItem value="medium">Medium</SelectItem>
                        <SelectItem value="low">Low</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="type">Type</Label>
                    <Select name="type" defaultValue="general">
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="general">General</SelectItem>
                        <SelectItem value="proposal_follow_up">Proposal Follow-up</SelectItem>
                        <SelectItem value="check_in">Check-in</SelectItem>
                        <SelectItem value="meeting_schedule">Meeting Schedule</SelectItem>
                        <SelectItem value="quote_reminder">Quote Reminder</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </div>
              <DialogFooter>
                <Button type="submit" disabled={isPending}>
                  {isPending ? "Creating..." : "Create Reminder"}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="space-y-3">
        {reminders.length === 0 ? (
          <Card>
            <CardContent className="p-6 text-center text-gray-500">
              No {showUpcoming ? "upcoming " : ""}reminders found. 
              {!showUpcoming && " Add your first reminder to start tracking follow-ups."}
            </CardContent>
          </Card>
        ) : (
          reminders.map((reminder: FollowUpReminderWithDetails) => {
            const isOverdue = new Date(reminder.dueDate) < new Date() && !reminder.isCompleted;
            const isUpcoming = new Date(reminder.dueDate) > new Date() && 
                              new Date(reminder.dueDate) <= new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

            return (
              <Card 
                key={reminder.id} 
                className={`${isOverdue ? "border-l-4 border-l-red-500" : ""} 
                           ${isUpcoming && !reminder.isCompleted ? "border-l-4 border-l-yellow-500" : ""}
                           ${reminder.isCompleted ? "opacity-75" : ""}`}
              >
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between">
                    <div className="space-y-1 flex-1">
                      <div className="flex items-center gap-2">
                        <CardTitle className={`text-sm ${reminder.isCompleted ? "line-through" : ""}`}>
                          {reminder.title}
                        </CardTitle>
                        {reminder.isCompleted && (
                          <CheckCircle2 className="h-4 w-4 text-green-500" />
                        )}
                      </div>
                      <div className="flex items-center gap-2 text-xs text-gray-500">
                        <span>{reminder.client.name}</span>
                        {reminder.project && (
                          <>
                            <span>•</span>
                            <span>{reminder.project.name}</span>
                          </>
                        )}
                      </div>
                      <div className="flex items-center gap-2 text-xs">
                        <Calendar className="h-3 w-3" />
                        <span className={isOverdue ? "text-red-600 font-medium" : ""}>
                          Due {format(new Date(reminder.dueDate), "MMM dd, yyyy 'at' h:mm a")}
                        </span>
                        {isOverdue && <span className="text-red-600 font-medium">(Overdue)</span>}
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge className={getPriorityColor(reminder.priority)}>
                        <span className="flex items-center gap-1">
                          {getPriorityIcon(reminder.priority)}
                          {reminder.priority}
                        </span>
                      </Badge>
                      {!reminder.isCompleted && (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => completeReminderMutation.mutate(reminder.id)}
                          title="Mark as completed"
                        >
                          <CheckCircle2 className="h-4 w-4" />
                        </Button>
                      )}
                      <Button variant="ghost" size="sm" onClick={() => setEditingReminder(reminder)}>
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => deleteReminderMutation.mutate(reminder.id)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </CardHeader>
                {reminder.description && (
                  <CardContent className="pt-0">
                    <p className="text-sm text-gray-700">{reminder.description}</p>
                  </CardContent>
                )}
              </Card>
            );
          })
        )}
      </div>

      {/* Edit Dialog */}
      <Dialog open={!!editingReminder} onOpenChange={() => setEditingReminder(null)}>
        <DialogContent className="sm:max-w-[600px]">
          <form onSubmit={handleSubmit}>
            <DialogHeader>
              <DialogTitle>Edit Follow-up Reminder</DialogTitle>
              <DialogDescription>
                Update reminder details
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="edit-title">Title</Label>
                <Input
                  id="edit-title"
                  name="title"
                  defaultValue={editingReminder?.title}
                  placeholder="Follow up on proposal"
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-description">Description</Label>
                <Textarea
                  id="edit-description"
                  name="description"
                  defaultValue={editingReminder?.description || ""}
                  placeholder="Details about the follow-up..."
                  rows={3}
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="edit-clientId">Client</Label>
                  <Select name="clientId" defaultValue={editingReminder?.clientId}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {clients.map((client: Client) => (
                        <SelectItem key={client.id} value={client.id}>
                          {client.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="edit-projectId">Project (Optional)</Label>
                  <Select name="projectId" defaultValue={editingReminder?.projectId || ""}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="">No project</SelectItem>
                      {projects.map((project: Project) => (
                        <SelectItem key={project.id} value={project.id}>
                          {project.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="grid grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="edit-dueDate">Due Date</Label>
                  <Input
                    id="edit-dueDate"
                    name="dueDate"
                    type="datetime-local"
                    defaultValue={editingReminder ? 
                      new Date(editingReminder.dueDate).toISOString().slice(0, 16) : ""}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="edit-priority">Priority</Label>
                  <Select name="priority" defaultValue={editingReminder?.priority}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="urgent">Urgent</SelectItem>
                      <SelectItem value="high">High</SelectItem>
                      <SelectItem value="medium">Medium</SelectItem>
                      <SelectItem value="low">Low</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="edit-type">Type</Label>
                  <Select name="type" defaultValue={editingReminder?.type}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="general">General</SelectItem>
                      <SelectItem value="proposal_follow_up">Proposal Follow-up</SelectItem>
                      <SelectItem value="check_in">Check-in</SelectItem>
                      <SelectItem value="meeting_schedule">Meeting Schedule</SelectItem>
                      <SelectItem value="quote_reminder">Quote Reminder</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>
            <DialogFooter>
              <Button type="submit" disabled={isPending}>
                {isPending ? "Updating..." : "Update Reminder"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}