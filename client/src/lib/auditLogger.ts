// Audit logging system for tracking user actions
import { permissionManager } from "./permissions";
import { apiRequest } from "./queryClient";

export enum AuditAction {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  EXPORT = 'export',
  LOGIN = 'login',
  LOGOUT = 'logout'
}

export enum AuditEntity {
  CLIENT = 'client',
  PROJECT = 'project',
  COMMUNICATION = 'communication',
  DOCUMENT = 'document',
  USER = 'user',
  SYSTEM = 'system'
}

export interface AuditLog {
  id: string;
  userId: string;
  userEmail: string;
  userName: string;
  action: AuditAction;
  entity: AuditEntity;
  entityId?: string;
  entityName?: string;
  details?: Record<string, any>;
  timestamp: string;
  ipAddress?: string;
  userAgent?: string;
}

class AuditLogger {
  private logs: AuditLog[] = [];
  private maxLogs = 1000; // Keep last 1000 logs in memory

  async log(
    action: AuditAction,
    entity: AuditEntity,
    entityId?: string,
    entityName?: string,
    details?: Record<string, any>
  ): Promise<void> {
    const user = permissionManager.user;
    if (!user) return;

    const logEntry: AuditLog = {
      id: `audit-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      userId: user.id,
      userEmail: user.email,
      userName: permissionManager.getDisplayName(),
      action,
      entity,
      entityId,
      entityName,
      details,
      timestamp: new Date().toISOString(),
      ipAddress: await this.getClientIP(),
      userAgent: navigator.userAgent
    };

    // Add to memory storage
    this.logs.unshift(logEntry);
    if (this.logs.length > this.maxLogs) {
      this.logs = this.logs.slice(0, this.maxLogs);
    }

    // Store in localStorage for persistence across sessions
    this.saveToLocalStorage();

    // In a real application, you would also send to server
    try {
      await this.sendToServer(logEntry);
    } catch (error) {
      console.warn('Failed to send audit log to server:', error);
    }
  }

  private async getClientIP(): Promise<string> {
    // In a real application, this would get the actual client IP
    // For demo purposes, return a placeholder
    return 'demo-ip';
  }

  private async sendToServer(logEntry: AuditLog): Promise<void> {
    // In a real application, send to audit log endpoint
    // For now, we'll just simulate the API call
    try {
      await apiRequest('POST', '/api/audit-logs', logEntry);
    } catch (error) {
      // Fail silently for demo purposes
    }
  }

  private saveToLocalStorage(): void {
    try {
      localStorage.setItem('audit_logs', JSON.stringify(this.logs.slice(0, 100))); // Save last 100
    } catch (error) {
      console.warn('Failed to save audit logs to localStorage:', error);
    }
  }

  private loadFromLocalStorage(): void {
    try {
      const stored = localStorage.getItem('audit_logs');
      if (stored) {
        this.logs = JSON.parse(stored);
      }
    } catch (error) {
      console.warn('Failed to load audit logs from localStorage:', error);
    }
  }

  getLogs(): AuditLog[] {
    return [...this.logs]; // Return copy to prevent mutation
  }

  getLogsForEntity(entity: AuditEntity, entityId?: string): AuditLog[] {
    return this.logs.filter(log => 
      log.entity === entity && 
      (!entityId || log.entityId === entityId)
    );
  }

  getLogsForUser(userId: string): AuditLog[] {
    return this.logs.filter(log => log.userId === userId);
  }

  getLogsForAction(action: AuditAction): AuditLog[] {
    return this.logs.filter(log => log.action === action);
  }

  getRecentLogs(limit: number = 50): AuditLog[] {
    return this.logs.slice(0, limit);
  }

  // Clear logs (admin only)
  clearLogs(): void {
    if (!permissionManager.hasRole(permissionManager.user?.role || 'sales_rep' as any)) {
      throw new Error('Insufficient permissions to clear audit logs');
    }
    this.logs = [];
    localStorage.removeItem('audit_logs');
  }

  // Initialize audit logger
  init(): void {
    this.loadFromLocalStorage();
    
    // Log session start
    this.log(AuditAction.LOGIN, AuditEntity.SYSTEM, undefined, 'Session Start');
  }
}

// Create global audit logger instance
export const auditLogger = new AuditLogger();

// Auto-initialize
auditLogger.init();

// Convenience functions for common audit actions
export const logClientAction = (action: AuditAction, clientId?: string, clientName?: string, details?: Record<string, any>) => {
  auditLogger.log(action, AuditEntity.CLIENT, clientId, clientName, details);
};

export const logProjectAction = (action: AuditAction, projectId?: string, projectName?: string, details?: Record<string, any>) => {
  auditLogger.log(action, AuditEntity.PROJECT, projectId, projectName, details);
};

export const logCommunicationAction = (action: AuditAction, communicationId?: string, subject?: string, details?: Record<string, any>) => {
  auditLogger.log(action, AuditEntity.COMMUNICATION, communicationId, subject, details);
};

export const logDocumentAction = (action: AuditAction, documentId?: string, documentName?: string, details?: Record<string, any>) => {
  auditLogger.log(action, AuditEntity.DOCUMENT, documentId, documentName, details);
};

export const logSystemAction = (action: AuditAction, details?: Record<string, any>) => {
  auditLogger.log(action, AuditEntity.SYSTEM, undefined, undefined, details);
};