import React, { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Search, Filter, Download, Eye, Shield, Clock } from "lucide-react";
import { auditLogger, AuditAction, AuditEntity, type AuditLog } from "@/lib/auditLogger";
import { permissionManager, Permission } from "@/lib/permissions";
import { format } from "date-fns";
import { useToast } from "@/hooks/use-toast";

export function AuditLogViewer() {
  const [logs, setLogs] = useState<AuditLog[]>(auditLogger.getLogs());
  const [searchTerm, setSearchTerm] = useState("");
  const [actionFilter, setActionFilter] = useState<string>("all");
  const [entityFilter, setEntityFilter] = useState<string>("all");
  const [userFilter, setUserFilter] = useState<string>("all");
  const { toast } = useToast();

  // Check if user can view audit logs
  if (!permissionManager.hasPermission(Permission.VIEW_AUDIT_LOGS)) {
    return (
      <Card className="mx-auto max-w-md mt-8">
        <CardHeader className="text-center">
          <Shield className="mx-auto h-12 w-12 text-gray-400 mb-4" />
          <CardTitle>Access Restricted</CardTitle>
          <CardDescription>
            You don't have permission to view audit logs. Contact your manager.
          </CardDescription>
        </CardHeader>
      </Card>
    );
  }

  // Filter logs based on search and filters
  const filteredLogs = logs.filter(log => {
    const matchesSearch = searchTerm === "" || 
      log.userName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      log.userEmail.toLowerCase().includes(searchTerm.toLowerCase()) ||
      log.entityName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      log.details && JSON.stringify(log.details).toLowerCase().includes(searchTerm.toLowerCase());

    const matchesAction = actionFilter === "all" || log.action === actionFilter;
    const matchesEntity = entityFilter === "all" || log.entity === entityFilter;
    const matchesUser = userFilter === "all" || log.userId === userFilter;

    return matchesSearch && matchesAction && matchesEntity && matchesUser;
  });

  // Get unique users for filter
  const uniqueUsers = Array.from(new Set(logs.map(log => log.userId))).map(id => {
    const log = logs.find(l => l.userId === id);
    return { id, name: log?.userName || 'Unknown', email: log?.userEmail || '' };
  });

  const handleExportLogs = () => {
    if (!permissionManager.hasPermission(Permission.EXPORT_REPORTS)) {
      toast({
        title: "Access Denied",
        description: "You don't have permission to export reports.",
        variant: "destructive",
      });
      return;
    }

    const csvContent = [
      ['Timestamp', 'User', 'Email', 'Action', 'Entity', 'Entity Name', 'Details'].join(','),
      ...filteredLogs.map(log => [
        `"${log.timestamp}"`,
        `"${log.userName}"`,
        `"${log.userEmail}"`,
        `"${log.action}"`,
        `"${log.entity}"`,
        `"${log.entityName || ''}"`,
        `"${log.details ? JSON.stringify(log.details) : ''}"`
      ].join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `audit-logs-${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
    URL.revokeObjectURL(url);

    toast({
      title: "Export Complete",
      description: `Exported ${filteredLogs.length} audit log entries`,
    });
  };

  const getActionColor = (action: AuditAction) => {
    switch (action) {
      case AuditAction.CREATE:
        return "bg-green-100 text-green-800 border-green-200";
      case AuditAction.UPDATE:
        return "bg-blue-100 text-blue-800 border-blue-200";
      case AuditAction.DELETE:
        return "bg-red-100 text-red-800 border-red-200";
      case AuditAction.EXPORT:
        return "bg-purple-100 text-purple-800 border-purple-200";
      case AuditAction.LOGIN:
      case AuditAction.LOGOUT:
        return "bg-gray-100 text-gray-800 border-gray-200";
      default:
        return "bg-gray-100 text-gray-800 border-gray-200";
    }
  };

  const getEntityIcon = (entity: AuditEntity) => {
    const iconClass = "h-4 w-4";
    switch (entity) {
      case AuditEntity.CLIENT:
        return <Eye className={iconClass} />;
      case AuditEntity.PROJECT:
        return <Eye className={iconClass} />;
      case AuditEntity.COMMUNICATION:
        return <Eye className={iconClass} />;
      case AuditEntity.DOCUMENT:
        return <Eye className={iconClass} />;
      case AuditEntity.SYSTEM:
        return <Shield className={iconClass} />;
      default:
        return <Eye className={iconClass} />;
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center">
                <Shield className="mr-2 h-5 w-5" />
                Audit Logs
              </CardTitle>
              <CardDescription>
                Track all user actions and system changes for accountability
              </CardDescription>
            </div>
            {permissionManager.hasPermission(Permission.EXPORT_REPORTS) && (
              <Button onClick={handleExportLogs} variant="outline">
                <Download className="mr-2 h-4 w-4" />
                Export Logs
              </Button>
            )}
          </div>
        </CardHeader>
        <CardContent>
          {/* Filters */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 mb-6">
            <div className="lg:col-span-2">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                <Input
                  placeholder="Search logs..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-9"
                />
              </div>
            </div>
            
            <Select value={actionFilter} onValueChange={setActionFilter}>
              <SelectTrigger>
                <SelectValue placeholder="All Actions" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Actions</SelectItem>
                {Object.values(AuditAction).map(action => (
                  <SelectItem key={action} value={action}>
                    {action.charAt(0).toUpperCase() + action.slice(1)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select value={entityFilter} onValueChange={setEntityFilter}>
              <SelectTrigger>
                <SelectValue placeholder="All Entities" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Entities</SelectItem>
                {Object.values(AuditEntity).map(entity => (
                  <SelectItem key={entity} value={entity}>
                    {entity.charAt(0).toUpperCase() + entity.slice(1)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select value={userFilter} onValueChange={setUserFilter}>
              <SelectTrigger>
                <SelectValue placeholder="All Users" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Users</SelectItem>
                {uniqueUsers.map(user => (
                  <SelectItem key={user.id} value={user.id}>
                    {user.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Results Summary */}
          <div className="flex items-center justify-between mb-4">
            <p className="text-sm text-gray-600">
              Showing {filteredLogs.length} of {logs.length} log entries
            </p>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                setSearchTerm("");
                setActionFilter("all");
                setEntityFilter("all");
                setUserFilter("all");
              }}
            >
              Clear Filters
            </Button>
          </div>

          {/* Audit Logs Table */}
          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-32">
                    <div className="flex items-center">
                      <Clock className="mr-2 h-4 w-4" />
                      Time
                    </div>
                  </TableHead>
                  <TableHead>User</TableHead>
                  <TableHead>Action</TableHead>
                  <TableHead>Entity</TableHead>
                  <TableHead>Entity Name</TableHead>
                  <TableHead>Details</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredLogs.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center py-8 text-gray-500">
                      No audit logs match your criteria
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredLogs.slice(0, 100).map((log) => ( // Show max 100 rows for performance
                    <TableRow key={log.id}>
                      <TableCell className="font-mono text-xs">
                        {format(new Date(log.timestamp), 'MMM dd, HH:mm:ss')}
                      </TableCell>
                      <TableCell>
                        <div>
                          <div className="font-medium">{log.userName}</div>
                          <div className="text-sm text-gray-500">{log.userEmail}</div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge className={getActionColor(log.action)} variant="outline">
                          {log.action.toUpperCase()}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center">
                          {getEntityIcon(log.entity)}
                          <span className="ml-2 capitalize">{log.entity}</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="max-w-32 truncate" title={log.entityName}>
                          {log.entityName || '-'}
                        </div>
                      </TableCell>
                      <TableCell>
                        {log.details && (
                          <div className="max-w-48 truncate text-sm text-gray-600" 
                               title={JSON.stringify(log.details, null, 2)}>
                            {Object.keys(log.details).join(', ')}
                          </div>
                        )}
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>

          {filteredLogs.length > 100 && (
            <div className="mt-4 p-4 bg-gray-50 rounded-lg text-center text-sm text-gray-600">
              Showing first 100 entries. Use filters to narrow results.
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}