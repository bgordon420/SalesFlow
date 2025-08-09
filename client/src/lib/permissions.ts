// Role-based permissions system
export enum UserRole {
  SALES_REP = 'sales_rep',
  MANAGER = 'manager',
  ADMIN = 'admin'
}

export enum Permission {
  // Read permissions
  READ_CLIENTS = 'read_clients',
  READ_PROJECTS = 'read_projects',
  READ_COMMUNICATIONS = 'read_communications',
  READ_DOCUMENTS = 'read_documents',
  
  // Create permissions
  CREATE_CLIENTS = 'create_clients',
  CREATE_PROJECTS = 'create_projects',
  CREATE_COMMUNICATIONS = 'create_communications',
  CREATE_DOCUMENTS = 'create_documents',
  
  // Update permissions
  UPDATE_CLIENTS = 'update_clients',
  UPDATE_PROJECTS = 'update_projects',
  UPDATE_COMMUNICATIONS = 'update_communications',
  UPDATE_DOCUMENTS = 'update_documents',
  
  // Delete permissions
  DELETE_CLIENTS = 'delete_clients',
  DELETE_PROJECTS = 'delete_projects',
  DELETE_COMMUNICATIONS = 'delete_communications',
  DELETE_DOCUMENTS = 'delete_documents',
  
  // Special permissions
  EXPORT_REPORTS = 'export_reports',
  VIEW_AUDIT_LOGS = 'view_audit_logs',
  MANAGE_USERS = 'manage_users',
  VIEW_FINANCIAL_DATA = 'view_financial_data'
}

// Sales rep permissions
const SALES_REP_PERMISSIONS = [
  Permission.READ_CLIENTS,
  Permission.READ_PROJECTS,
  Permission.READ_COMMUNICATIONS,
  Permission.READ_DOCUMENTS,
  Permission.CREATE_CLIENTS,
  Permission.CREATE_PROJECTS,
  Permission.CREATE_COMMUNICATIONS,
  Permission.CREATE_DOCUMENTS,
  Permission.UPDATE_CLIENTS,
  Permission.UPDATE_PROJECTS,
  Permission.UPDATE_COMMUNICATIONS,
  Permission.UPDATE_DOCUMENTS,
];

// Manager permissions (includes all sales rep permissions plus additional ones)
const MANAGER_PERMISSIONS = [
  ...SALES_REP_PERMISSIONS,
  Permission.DELETE_CLIENTS,
  Permission.DELETE_PROJECTS,
  Permission.DELETE_COMMUNICATIONS,
  Permission.DELETE_DOCUMENTS,
  Permission.EXPORT_REPORTS,
  Permission.VIEW_AUDIT_LOGS,
  Permission.VIEW_FINANCIAL_DATA
];

// Role permission mappings
const ROLE_PERMISSIONS: Record<UserRole, Permission[]> = {
  [UserRole.SALES_REP]: SALES_REP_PERMISSIONS,
  [UserRole.MANAGER]: MANAGER_PERMISSIONS,
  [UserRole.ADMIN]: Object.values(Permission)
};

export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: UserRole;
}

export class PermissionManager {
  private user: User | null = null;

  constructor(user?: User) {
    this.user = user || null;
  }

  setUser(user: User) {
    this.user = user;
  }

  hasPermission(permission: Permission): boolean {
    if (!this.user) return false;
    
    const userPermissions = ROLE_PERMISSIONS[this.user.role] || [];
    return userPermissions.includes(permission);
  }

  hasRole(role: UserRole): boolean {
    return this.user?.role === role;
  }

  canDelete(): boolean {
    return this.hasPermission(Permission.DELETE_CLIENTS) || 
           this.hasPermission(Permission.DELETE_PROJECTS) || 
           this.hasPermission(Permission.DELETE_COMMUNICATIONS) || 
           this.hasPermission(Permission.DELETE_DOCUMENTS);
  }

  canExport(): boolean {
    return this.hasPermission(Permission.EXPORT_REPORTS);
  }

  canViewAuditLogs(): boolean {
    return this.hasPermission(Permission.VIEW_AUDIT_LOGS);
  }

  canManageUsers(): boolean {
    return this.hasPermission(Permission.MANAGE_USERS);
  }

  canViewFinancialData(): boolean {
    return this.hasPermission(Permission.VIEW_FINANCIAL_DATA);
  }

  // Get user display name
  getDisplayName(): string {
    if (!this.user) return 'Unknown User';
    return `${this.user.firstName} ${this.user.lastName}`.trim() || this.user.email;
  }

  // Get role display name
  getRoleDisplayName(): string {
    if (!this.user) return 'Unknown Role';
    
    switch (this.user.role) {
      case UserRole.SALES_REP:
        return 'Sales Representative';
      case UserRole.MANAGER:
        return 'Manager';
      case UserRole.ADMIN:
        return 'Administrator';
      default:
        return 'Unknown Role';
    }
  }
}

// Create a global permission manager instance
export const permissionManager = new PermissionManager();

// Demo user with manager role for testing
export const DEMO_USER: User = {
  id: 'demo-user',
  email: 'demo@floorpro.com',
  firstName: 'Demo',
  lastName: 'Manager',
  role: UserRole.MANAGER
};

// Initialize with demo user
permissionManager.setUser(DEMO_USER);