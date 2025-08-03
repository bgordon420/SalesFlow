import { useState, useEffect, useRef } from "react";
import { Play, Pause, Square, Clock, Save, MapPin, Tag } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";

interface TimeEntry {
  id: string;
  clientId?: string;
  projectId?: string;
  task: string;
  category: string;
  startTime: number;
  endTime?: number;
  duration: number; // in seconds
  notes: string;
  location?: {
    latitude: number;
    longitude: number;
    address?: string;
  };
  billable: boolean;
  hourlyRate?: number;
}

interface TimeTrackerProps {
  clientId?: string;
  projectId?: string;
  onSave?: (timeEntry: TimeEntry) => void;
}

const taskCategories = [
  { value: "site_visit", label: "Site Visit", billable: true },
  { value: "installation", label: "Installation", billable: true },
  { value: "measurement", label: "Measurement", billable: true },
  { value: "consultation", label: "Consultation", billable: true },
  { value: "inspection", label: "Inspection", billable: true },
  { value: "preparation", label: "Preparation", billable: true },
  { value: "cleanup", label: "Cleanup", billable: true },
  { value: "travel", label: "Travel", billable: false },
  { value: "administrative", label: "Administrative", billable: false },
  { value: "other", label: "Other", billable: true },
];

export function TimeTracker({ clientId, projectId, onSave }: TimeTrackerProps) {
  const [isTracking, setIsTracking] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [startTime, setStartTime] = useState<number | null>(null);
  const [pausedTime, setPausedTime] = useState(0);
  const [elapsedTime, setElapsedTime] = useState(0);
  const [task, setTask] = useState("");
  const [category, setCategory] = useState("");
  const [notes, setNotes] = useState("");
  const [billable, setBillable] = useState(true);
  const [hourlyRate, setHourlyRate] = useState("75");
  const [location, setLocation] = useState<{ latitude: number; longitude: number; address?: string } | null>(null);
  
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Update timer every second
  useEffect(() => {
    if (isTracking && !isPaused && startTime) {
      intervalRef.current = setInterval(() => {
        setElapsedTime(Date.now() - startTime - pausedTime);
      }, 1000);
    } else {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [isTracking, isPaused, startTime, pausedTime]);

  // Get current location
  const getCurrentLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setLocation({
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
          });
        },
        (error) => {
          console.error('Error getting location:', error);
        }
      );
    }
  };

  const startTimer = () => {
    const now = Date.now();
    setStartTime(now);
    setIsTracking(true);
    setIsPaused(false);
    setPausedTime(0);
    setElapsedTime(0);
    getCurrentLocation();

    toast({
      title: "Timer Started",
      description: "Time tracking has begun for this task.",
    });
  };

  const pauseTimer = () => {
    if (isTracking && !isPaused) {
      setIsPaused(true);
      setPausedTime(prev => prev + (startTime ? Date.now() - startTime : 0));
      
      toast({
        title: "Timer Paused",
        description: "Time tracking is paused. Click resume to continue.",
      });
    }
  };

  const resumeTimer = () => {
    if (isTracking && isPaused) {
      setStartTime(Date.now());
      setIsPaused(false);
      
      toast({
        title: "Timer Resumed",
        description: "Time tracking has resumed.",
      });
    }
  };

  const stopTimer = () => {
    if (isTracking) {
      const finalElapsedTime = isPaused ? 
        pausedTime : 
        (startTime ? Date.now() - startTime + pausedTime : 0);
      
      setElapsedTime(finalElapsedTime);
      setIsTracking(false);
      setIsPaused(false);
      
      toast({
        title: "Timer Stopped",
        description: "Time tracking has stopped. Review and save your entry.",
      });
    }
  };

  const resetTimer = () => {
    setIsTracking(false);
    setIsPaused(false);
    setStartTime(null);
    setPausedTime(0);
    setElapsedTime(0);
    setTask("");
    setCategory("");
    setNotes("");
    setLocation(null);
  };

  const formatTime = (milliseconds: number) => {
    const totalSeconds = Math.floor(milliseconds / 1000);
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;

    return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
  };

  const calculateCost = () => {
    const hours = elapsedTime / (1000 * 60 * 60);
    const rate = parseFloat(hourlyRate) || 0;
    return billable ? hours * rate : 0;
  };

  // Mutation for saving time entries
  const saveTimeEntryMutation = useMutation({
    mutationFn: async (timeEntry: Omit<TimeEntry, 'id'>) => {
      const communicationData = {
        type: 'note',
        subject: `Time Entry: ${timeEntry.task || timeEntry.category}`,
        content: `Task: ${timeEntry.task}\nCategory: ${timeEntry.category}\nDuration: ${formatTime(timeEntry.duration)}\nBillable: ${timeEntry.billable ? 'Yes' : 'No'}\n${timeEntry.billable ? `Rate: $${timeEntry.hourlyRate}/hr\nCost: $${calculateCost().toFixed(2)}` : ''}\nNotes: ${timeEntry.notes || 'None'}\n${timeEntry.location ? `Location: ${timeEntry.location.latitude.toFixed(6)}, ${timeEntry.location.longitude.toFixed(6)}` : ''}`,
        clientId: timeEntry.clientId,
        projectId: timeEntry.projectId,
        metadata: {
          timeEntry: timeEntry,
          timeTracking: true,
        }
      };
      
      return await apiRequest("/api/communications", "POST", communicationData);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/communications"] });
      toast({
        title: "Time Entry Saved",
        description: "Your time entry has been logged successfully.",
      });
      resetTimer();
      onSave?.({
        id: Date.now().toString(),
        clientId,
        projectId,
        task,
        category,
        startTime: startTime || Date.now(),
        endTime: Date.now(),
        duration: elapsedTime,
        notes,
        location: location || undefined,
        billable,
        hourlyRate: parseFloat(hourlyRate),
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to save time entry.",
        variant: "destructive",
      });
    },
  });

  const saveTimeEntry = () => {
    if (!task.trim() || !category) {
      toast({
        title: "Missing Information",
        description: "Please enter a task description and select a category.",
        variant: "destructive",
      });
      return;
    }

    if (elapsedTime < 1000) {
      toast({
        title: "Too Short",
        description: "Time entry must be at least 1 second long.",
        variant: "destructive",
      });
      return;
    }

    const timeEntry: Omit<TimeEntry, 'id'> = {
      clientId,
      projectId,
      task: task.trim(),
      category,
      startTime: startTime || Date.now() - elapsedTime,
      endTime: Date.now(),
      duration: elapsedTime,
      notes: notes.trim(),
      location: location || undefined,
      billable,
      hourlyRate: parseFloat(hourlyRate),
    };

    saveTimeEntryMutation.mutate(timeEntry);
  };

  const handleCategoryChange = (newCategory: string) => {
    setCategory(newCategory);
    const categoryInfo = taskCategories.find(c => c.value === newCategory);
    if (categoryInfo) {
      setBillable(categoryInfo.billable);
    }
  };

  return (
    <Card className="w-full max-w-2xl mx-auto">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Clock className="h-5 w-5" />
          Time Tracker
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Timer Display */}
        <div className="text-center">
          <div className="text-4xl font-mono font-bold text-primary mb-2">
            {formatTime(elapsedTime)}
          </div>
          <div className="flex items-center justify-center gap-2">
            {isTracking && (
              <Badge variant={isPaused ? "secondary" : "default"}>
                {isPaused ? "Paused" : "Running"}
              </Badge>
            )}
            {location && (
              <Badge variant="outline" className="flex items-center gap-1">
                <MapPin className="h-3 w-3" />
                Location Tracked
              </Badge>
            )}
          </div>
        </div>

        {/* Timer Controls */}
        <div className="flex justify-center gap-2">
          {!isTracking ? (
            <Button
              onClick={startTimer}
              size="lg"
              className="bg-green-500 hover:bg-green-600 text-white"
              disabled={!task.trim() || !category}
            >
              <Play className="h-5 w-5 mr-2" />
              Start Timer
            </Button>
          ) : (
            <>
              {isPaused ? (
                <Button
                  onClick={resumeTimer}
                  size="lg"
                  className="bg-green-500 hover:bg-green-600 text-white"
                >
                  <Play className="h-5 w-5 mr-2" />
                  Resume
                </Button>
              ) : (
                <Button
                  onClick={pauseTimer}
                  size="lg"
                  className="bg-yellow-500 hover:bg-yellow-600 text-white"
                >
                  <Pause className="h-5 w-5 mr-2" />
                  Pause
                </Button>
              )}
              <Button
                onClick={stopTimer}
                size="lg"
                variant="destructive"
              >
                <Square className="h-5 w-5 mr-2" />
                Stop
              </Button>
            </>
          )}
        </div>

        {/* Task Information */}
        <div className="space-y-4">
          <div>
            <Label htmlFor="task">Task Description *</Label>
            <Input
              id="task"
              value={task}
              onChange={(e) => setTask(e.target.value)}
              placeholder="Describe what you're working on..."
              className="text-base"
              disabled={isTracking && !isPaused}
            />
          </div>

          <div>
            <Label htmlFor="category">Category *</Label>
            <Select value={category} onValueChange={handleCategoryChange} disabled={isTracking && !isPaused}>
              <SelectTrigger>
                <SelectValue placeholder="Select task category" />
              </SelectTrigger>
              <SelectContent>
                {taskCategories.map((cat) => (
                  <SelectItem key={cat.value} value={cat.value}>
                    <div className="flex items-center gap-2">
                      {cat.label}
                      <Badge variant={cat.billable ? "default" : "secondary"} className="text-xs">
                        {cat.billable ? "Billable" : "Non-billable"}
                      </Badge>
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="flex items-center space-x-2">
              <input
                type="checkbox"
                id="billable"
                checked={billable}
                onChange={(e) => setBillable(e.target.checked)}
                className="rounded"
              />
              <Label htmlFor="billable" className="text-sm">Billable</Label>
            </div>
            
            {billable && (
              <div>
                <Label htmlFor="rate">Hourly Rate ($)</Label>
                <Input
                  id="rate"
                  type="number"
                  value={hourlyRate}
                  onChange={(e) => setHourlyRate(e.target.value)}
                  placeholder="75"
                  className="text-base"
                />
              </div>
            )}
          </div>

          <div>
            <Label htmlFor="notes">Notes</Label>
            <Textarea
              id="notes"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Additional details about this time entry..."
              rows={3}
              className="text-base resize-none"
            />
          </div>
        </div>

        {/* Cost Calculation */}
        {billable && elapsedTime > 0 && (
          <div className="bg-green-50 p-4 rounded-lg">
            <div className="text-sm font-medium text-green-800 mb-1">Billable Amount</div>
            <div className="text-2xl font-bold text-green-600">
              ${calculateCost().toFixed(2)}
            </div>
            <div className="text-xs text-green-600">
              {(elapsedTime / (1000 * 60 * 60)).toFixed(2)} hours × ${hourlyRate}/hr
            </div>
          </div>
        )}

        {/* Action Buttons */}
        {!isTracking && elapsedTime > 0 && (
          <div className="flex gap-2">
            <Button variant="outline" onClick={resetTimer} className="flex-1">
              Reset
            </Button>
            <Button 
              onClick={saveTimeEntry}
              disabled={saveTimeEntryMutation.isPending}
              className="flex-1"
            >
              <Save className="h-4 w-4 mr-2" />
              {saveTimeEntryMutation.isPending ? 'Saving...' : 'Save Entry'}
            </Button>
          </div>
        )}

        {/* Status Info */}
        <div className="text-xs text-gray-500 text-center">
          {isTracking ? (
            isPaused ? 
              "Timer is paused. Click Resume to continue tracking." :
              "Timer is running. Your time is being tracked automatically."
          ) : elapsedTime > 0 ? (
            "Timer stopped. Review your entry and save when ready."
          ) : (
            "Enter task details and click Start Timer to begin tracking time."
          )}
        </div>
      </CardContent>
    </Card>
  );
}