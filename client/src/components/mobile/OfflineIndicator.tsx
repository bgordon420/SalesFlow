import { useState, useEffect } from "react";
import { Wifi, WifiOff, Cloud, CloudOff, AlertTriangle } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";

interface OfflineData {
  id: string;
  type: 'client' | 'communication' | 'note' | 'document';
  data: any;
  timestamp: number;
  action: 'create' | 'update' | 'delete';
}

export function OfflineIndicator() {
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [offlineQueue, setOfflineQueue] = useState<OfflineData[]>([]);
  const [isSyncing, setIsSyncing] = useState(false);
  
  const { toast } = useToast();

  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true);
      toast({
        title: "Back Online",
        description: "Connection restored. Syncing data...",
      });
      syncOfflineData();
    };

    const handleOffline = () => {
      setIsOnline(false);
      toast({
        title: "Offline Mode",
        description: "Working offline. Data will sync when connection is restored.",
        variant: "destructive",
      });
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    // Load offline queue from localStorage
    loadOfflineQueue();

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const loadOfflineQueue = () => {
    try {
      const stored = localStorage.getItem('floorpro-offline-queue');
      if (stored) {
        setOfflineQueue(JSON.parse(stored));
      }
    } catch (error) {
      console.error('Failed to load offline queue:', error);
    }
  };

  const saveOfflineQueue = (queue: OfflineData[]) => {
    try {
      localStorage.setItem('floorpro-offline-queue', JSON.stringify(queue));
    } catch (error) {
      console.error('Failed to save offline queue:', error);
    }
  };

  const addToOfflineQueue = (item: Omit<OfflineData, 'id' | 'timestamp'>) => {
    const newItem: OfflineData = {
      ...item,
      id: Date.now().toString(),
      timestamp: Date.now(),
    };

    const updatedQueue = [...offlineQueue, newItem];
    setOfflineQueue(updatedQueue);
    saveOfflineQueue(updatedQueue);

    toast({
      title: "Saved Offline",
      description: "Data saved locally and will sync when online.",
    });
  };

  const syncOfflineData = async () => {
    if (offlineQueue.length === 0 || isSyncing) return;

    setIsSyncing(true);

    try {
      const syncPromises = offlineQueue.map(async (item) => {
        try {
          // Here you would implement the actual API calls based on item.type and item.action
          // For now, we'll simulate the sync
          await new Promise(resolve => setTimeout(resolve, 1000));
          return { success: true, item };
        } catch (error) {
          return { success: false, item, error };
        }
      });

      const results = await Promise.allSettled(syncPromises);
      
      let successCount = 0;
      let failedItems: OfflineData[] = [];

      results.forEach((result) => {
        if (result.status === 'fulfilled' && result.value.success) {
          successCount++;
        } else if (result.status === 'fulfilled' && !result.value.success) {
          failedItems.push(result.value.item);
        }
      });

      // Update queue with only failed items
      setOfflineQueue(failedItems);
      saveOfflineQueue(failedItems);

      if (successCount > 0) {
        toast({
          title: "Sync Complete",
          description: `${successCount} item${successCount > 1 ? 's' : ''} synced successfully.`,
        });
      }

      if (failedItems.length > 0) {
        toast({
          title: "Sync Issues",
          description: `${failedItems.length} item${failedItems.length > 1 ? 's' : ''} failed to sync. Will retry later.`,
          variant: "destructive",
        });
      }

    } catch (error) {
      console.error('Sync failed:', error);
      toast({
        title: "Sync Failed",
        description: "Failed to sync offline data. Will retry automatically.",
        variant: "destructive",
      });
    } finally {
      setIsSyncing(false);
    }
  };

  const clearOfflineQueue = () => {
    setOfflineQueue([]);
    localStorage.removeItem('floorpro-offline-queue');
    toast({
      title: "Queue Cleared",
      description: "Offline data queue has been cleared.",
    });
  };

  // Show minimal indicator when online and no queue
  if (isOnline && offlineQueue.length === 0) {
    return (
      <div className="fixed top-4 right-4 z-40">
        <Badge variant="secondary" className="bg-green-100 text-green-800">
          <Wifi className="h-3 w-3 mr-1" />
          Online
        </Badge>
      </div>
    );
  }

  return (
    <div className="fixed top-4 right-4 z-40 max-w-sm">
      <Card className={cn(
        "shadow-lg",
        isOnline ? "bg-white" : "bg-yellow-50 border-yellow-200"
      )}>
        <CardContent className="p-4">
          <div className="flex items-center gap-2 mb-2">
            {isOnline ? (
              <>
                <Wifi className="h-4 w-4 text-green-500" />
                <span className="text-sm font-medium text-green-700">Online</span>
                {isSyncing && (
                  <Cloud className="h-4 w-4 text-blue-500 animate-pulse" />
                )}
              </>
            ) : (
              <>
                <WifiOff className="h-4 w-4 text-orange-500" />
                <span className="text-sm font-medium text-orange-700">Offline Mode</span>
                <CloudOff className="h-4 w-4 text-orange-500" />
              </>
            )}
          </div>

          {offlineQueue.length > 0 && (
            <div className="space-y-2">
              <div className="flex items-center gap-1 text-xs text-gray-600">
                <AlertTriangle className="h-3 w-3" />
                <span>{offlineQueue.length} item{offlineQueue.length > 1 ? 's' : ''} pending sync</span>
              </div>

              <div className="flex gap-2">
                {isOnline && (
                  <Button
                    size="sm"
                    onClick={syncOfflineData}
                    disabled={isSyncing}
                    className="text-xs h-7"
                  >
                    {isSyncing ? (
                      <>
                        <Cloud className="h-3 w-3 mr-1 animate-spin" />
                        Syncing...
                      </>
                    ) : (
                      <>
                        <Cloud className="h-3 w-3 mr-1" />
                        Sync Now
                      </>
                    )}
                  </Button>
                )}
                
                <Button
                  size="sm"
                  variant="outline"
                  onClick={clearOfflineQueue}
                  className="text-xs h-7"
                >
                  Clear
                </Button>
              </div>

              {/* Queue details */}
              <div className="text-xs text-gray-500 space-y-1">
                {offlineQueue.slice(0, 3).map((item) => (
                  <div key={item.id} className="flex justify-between">
                    <span className="capitalize">{item.type} {item.action}</span>
                    <span>{new Date(item.timestamp).toLocaleTimeString()}</span>
                  </div>
                ))}
                {offlineQueue.length > 3 && (
                  <div className="text-center">
                    +{offlineQueue.length - 3} more...
                  </div>
                )}
              </div>
            </div>
          )}

          {!isOnline && (
            <div className="text-xs text-orange-600 mt-2">
              Data will be saved locally and synced when connection is restored.
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

// Export function to add items to offline queue
export const useOfflineQueue = () => {
  return {
    addToOfflineQueue: (item: Omit<OfflineData, 'id' | 'timestamp'>) => {
      // This would be implemented to work with the OfflineIndicator component
      const event = new CustomEvent('addToOfflineQueue', { detail: item });
      window.dispatchEvent(event);
    }
  };
};