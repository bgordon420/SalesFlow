import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Users, Plus, X, UserPlus } from "lucide-react";
import { format } from "date-fns";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { ProjectTeamMember, User } from "@shared/schema";

interface ProjectTeamProps {
  projectId: string;
}

export function ProjectTeam({ projectId }: ProjectTeamProps) {
  const [newMemberEmail, setNewMemberEmail] = useState("");
  const [showAddForm, setShowAddForm] = useState(false);
  const { toast } = useToast();

  const { data: teamMembers = [], isLoading } = useQuery<(ProjectTeamMember & { user: User })[]>({
    queryKey: ['/api/projects', projectId, 'team'],
  });

  const addMemberMutation = useMutation({
    mutationFn: async (email: string) => {
      return apiRequest("POST", `/api/projects/${projectId}/team`, { userEmail: email });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/projects', projectId, 'team'] });
      setNewMemberEmail("");
      setShowAddForm(false);
      toast({
        title: "Team member added",
        description: "The user has been added to the project team.",
      });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: "Failed to add team member. Please check the email and try again.",
        variant: "destructive",
      });
    },
  });

  const removeMemberMutation = useMutation({
    mutationFn: async (userId: string) => {
      return apiRequest("DELETE", `/api/projects/${projectId}/team/${userId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/projects', projectId, 'team'] });
      toast({
        title: "Team member removed",
        description: "The user has been removed from the project team.",
      });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: "Failed to remove team member. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleAddMember = () => {
    if (!newMemberEmail.trim()) return;
    addMemberMutation.mutate(newMemberEmail);
  };

  const handleRemoveMember = (userId: string) => {
    removeMemberMutation.mutate(userId);
  };

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="w-5 h-5" />
            Project Team
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8">
            <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600 mx-auto"></div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Users className="w-5 h-5" />
            Project Team ({teamMembers.length})
          </div>
          <Button
            size="sm"
            onClick={() => setShowAddForm(!showAddForm)}
            variant="outline"
          >
            <Plus className="w-4 h-4 mr-2" />
            Add Member
          </Button>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {showAddForm && (
          <div className="flex gap-2 p-4 border rounded-lg bg-gray-50">
            <Input
              placeholder="Enter email address..."
              value={newMemberEmail}
              onChange={(e) => setNewMemberEmail(e.target.value)}
              className="flex-1"
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  handleAddMember();
                }
              }}
            />
            <Button
              onClick={handleAddMember}
              disabled={!newMemberEmail.trim() || addMemberMutation.isPending}
              size="sm"
            >
              <UserPlus className="w-4 h-4" />
            </Button>
            <Button
              onClick={() => {
                setShowAddForm(false);
                setNewMemberEmail("");
              }}
              variant="outline"
              size="sm"
            >
              <X className="w-4 h-4" />
            </Button>
          </div>
        )}

        <div className="space-y-3">
          {teamMembers.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <Users className="w-12 h-12 mx-auto mb-4 text-gray-300" />
              <p>No team members yet. Add collaborators to get started!</p>
            </div>
          ) : (
            teamMembers.map((member: any) => (
              <div key={member.id} className="flex items-center justify-between p-3 border rounded-lg">
                <div className="flex items-center gap-3">
                  <Avatar className="w-10 h-10">
                    <AvatarImage src={member.user?.profileImageUrl} />
                    <AvatarFallback>
                      {member.user?.firstName?.[0] || member.user?.email?.[0] || 'U'}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-medium">
                        {member.user?.firstName && member.user?.lastName
                          ? `${member.user.firstName} ${member.user.lastName}`
                          : member.user?.email || 'User'}
                      </span>
                      <Badge variant="secondary" className="text-xs">
                        {member.role || 'Member'}
                      </Badge>
                    </div>
                    <p className="text-sm text-gray-500">
                      Added {format(new Date(member.addedAt), 'MMM d, yyyy')}
                    </p>
                  </div>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => handleRemoveMember(member.userId)}
                  disabled={removeMemberMutation.isPending}
                  className="text-red-600 hover:text-red-700 hover:bg-red-50"
                >
                  <X className="w-4 h-4" />
                </Button>
              </div>
            ))
          )}
        </div>
      </CardContent>
    </Card>
  );
}