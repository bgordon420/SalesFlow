import React, { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Shield, User as UserIcon, Crown, Settings } from "lucide-react";
import { permissionManager, UserRole, type User } from "@/lib/permissions";
import { useToast } from "@/hooks/use-toast";

interface RoleSwitcherProps {
  onRoleChange?: () => void;
}

export function RoleSwitcher({ onRoleChange }: RoleSwitcherProps) {
  const [currentRole, setCurrentRole] = useState<UserRole>(permissionManager.user?.role || UserRole.MANAGER);
  const { toast } = useToast();

  const handleRoleChange = (newRole: string) => {
    const role = newRole as UserRole;
    
    // Create a new demo user with the selected role
    const newUser: User = {
      id: 'demo-user',
      role,
      firstName: role === UserRole.SALES_REP ? 'Demo Sales' : role === UserRole.MANAGER ? 'Demo' : 'Demo Admin',
      lastName: role === UserRole.SALES_REP ? 'Rep' : role === UserRole.MANAGER ? 'Manager' : 'Admin',
      email: `demo-${role.replace('_', '-')}@floorpro.com`,
    };

    // Update the permission manager
    permissionManager.setUser(newUser);
    setCurrentRole(role);

    // Show toast notification
    toast({
      title: "Role Switched",
      description: `You are now acting as a ${permissionManager.getRoleDisplayName()}`,
    });

    // Trigger callback to refresh UI
    onRoleChange?.();
  };

  const getRoleIcon = (role: UserRole) => {
    switch (role) {
      case UserRole.SALES_REP:
        return <UserIcon className="h-4 w-4" />;
      case UserRole.MANAGER:
        return <Shield className="h-4 w-4" />;
      case UserRole.ADMIN:
        return <Crown className="h-4 w-4" />;
      default:
        return <UserIcon className="h-4 w-4" />;
    }
  };

  const getRoleColor = (role: UserRole) => {
    switch (role) {
      case UserRole.SALES_REP:
        return "bg-blue-100 text-blue-800 border-blue-200";
      case UserRole.MANAGER:
        return "bg-green-100 text-green-800 border-green-200";
      case UserRole.ADMIN:
        return "bg-purple-100 text-purple-800 border-purple-200";
      default:
        return "bg-gray-100 text-gray-800 border-gray-200";
    }
  };

  const getRoleDescription = (role: UserRole) => {
    switch (role) {
      case UserRole.SALES_REP:
        return "Can create, read, and update records. Cannot delete or export.";
      case UserRole.MANAGER:
        return "Full access including deletions, exports, and audit logs.";
      case UserRole.ADMIN:
        return "Complete system access including user management.";
      default:
        return "";
    }
  };

  return (
    <Card className="w-full max-w-md">
      <CardHeader className="pb-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Settings className="h-5 w-5 text-gray-600" />
            <CardTitle className="text-lg">Demo Role</CardTitle>
          </div>
          <Badge className={getRoleColor(currentRole)} variant="outline">
            <div className="flex items-center space-x-1">
              {getRoleIcon(currentRole)}
              <span>{permissionManager.getRoleDisplayName()}</span>
            </div>
          </Badge>
        </div>
        <CardDescription>
          Switch between different user roles to test permission controls
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Current User Info */}
        <div className="p-3 bg-gray-50 rounded-lg">
          <div className="flex items-center justify-between">
            <div>
              <div className="font-medium">{permissionManager.getDisplayName()}</div>
              <div className="text-sm text-gray-600">{permissionManager.user?.email}</div>
            </div>
            <div className="flex items-center space-x-1 text-sm text-gray-600">
              {getRoleIcon(currentRole)}
            </div>
          </div>
          <p className="text-xs text-gray-500 mt-2">
            {getRoleDescription(currentRole)}
          </p>
        </div>

        {/* Role Selector */}
        <div className="space-y-2">
          <label className="text-sm font-medium text-gray-700">
            Switch Role (Demo Mode)
          </label>
          <Select value={currentRole} onValueChange={handleRoleChange}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={UserRole.SALES_REP}>
                <div className="flex items-center space-x-2">
                  <UserIcon className="h-4 w-4" />
                  <span>Sales Representative</span>
                </div>
              </SelectItem>
              <SelectItem value={UserRole.MANAGER}>
                <div className="flex items-center space-x-2">
                  <Shield className="h-4 w-4" />
                  <span>Manager</span>
                </div>
              </SelectItem>
              <SelectItem value={UserRole.ADMIN}>
                <div className="flex items-center space-x-2">
                  <Crown className="h-4 w-4" />
                  <span>Administrator</span>
                </div>
              </SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Permissions Summary */}
        <div className="space-y-2">
          <label className="text-sm font-medium text-gray-700">
            Current Permissions
          </label>
          <div className="space-y-1 text-xs">
            <div className="flex items-center justify-between">
              <span>Delete Records:</span>
              <Badge variant={permissionManager.canDelete() ? "default" : "secondary"}>
                {permissionManager.canDelete() ? "✓ Allowed" : "✗ Denied"}
              </Badge>
            </div>
            <div className="flex items-center justify-between">
              <span>Export Reports:</span>
              <Badge variant={permissionManager.canExport() ? "default" : "secondary"}>
                {permissionManager.canExport() ? "✓ Allowed" : "✗ Denied"}
              </Badge>
            </div>
            <div className="flex items-center justify-between">
              <span>View Audit Logs:</span>
              <Badge variant={permissionManager.canViewAuditLogs() ? "default" : "secondary"}>
                {permissionManager.canViewAuditLogs() ? "✓ Allowed" : "✗ Denied"}
              </Badge>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}