// Undo Manager for handling deletion operations with recovery
import { apiRequest } from "./queryClient";

export interface UndoAction {
  type: 'delete';
  entityType: 'client' | 'project' | 'communication' | 'document';
  entityId: string;
  entityData: any;
  undoEndpoint: string;
  undoData: any;
}

class UndoManager {
  private actions: Map<string, UndoAction> = new Map();
  private timeouts: Map<string, NodeJS.Timeout> = new Map();
  
  // Register an undo action
  registerUndo(action: UndoAction, timeoutMs: number = 10000) {
    const actionId = `${action.entityType}-${action.entityId}-${Date.now()}`;
    
    this.actions.set(actionId, action);
    
    // Auto-remove action after timeout
    const timeout = setTimeout(() => {
      this.actions.delete(actionId);
      this.timeouts.delete(actionId);
    }, timeoutMs);
    
    this.timeouts.set(actionId, timeout);
    
    return actionId;
  }
  
  // Execute undo action
  async executeUndo(actionId: string): Promise<boolean> {
    const action = this.actions.get(actionId);
    if (!action) return false;
    
    try {
      await apiRequest("POST", action.undoEndpoint, action.undoData);
      
      // Clean up
      const timeout = this.timeouts.get(actionId);
      if (timeout) {
        clearTimeout(timeout);
        this.timeouts.delete(actionId);
      }
      this.actions.delete(actionId);
      
      return true;
    } catch (error) {
      console.error("Failed to execute undo:", error);
      return false;
    }
  }
  
  // Cancel an undo action
  cancelUndo(actionId: string) {
    const timeout = this.timeouts.get(actionId);
    if (timeout) {
      clearTimeout(timeout);
      this.timeouts.delete(actionId);
    }
    this.actions.delete(actionId);
  }
  
  // Clear all pending undo actions
  clearAll() {
    this.timeouts.forEach(timeout => clearTimeout(timeout));
    this.timeouts.clear();
    this.actions.clear();
  }
}

export const undoManager = new UndoManager();