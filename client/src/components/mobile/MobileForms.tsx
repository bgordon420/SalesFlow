import { useState } from "react";
import { Camera, Mic, MapPin, Plus, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { VoiceNoteRecorder } from "./VoiceNoteRecorder";
import { LocationTracker } from "./LocationTracker";
import { useIsMobile } from "@/hooks/use-mobile";

interface QuickNoteFormProps {
  onSave?: (data: any) => void;
  onCancel?: () => void;
  clientId?: string;
  projectId?: string;
}

export function QuickNoteForm({ onSave, onCancel, clientId, projectId }: QuickNoteFormProps) {
  const [noteType, setNoteType] = useState<'text' | 'voice' | 'location'>('text');
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const isMobile = useIsMobile();

  if (!isMobile) return null;

  const handleSave = () => {
    onSave?.({
      title: title || 'Quick Note',
      content,
      type: noteType,
      clientId,
      projectId,
    });
  };

  return (
    <Card className="fixed inset-4 z-50 max-h-[90vh] overflow-y-auto">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
        <CardTitle className="text-lg">Quick Note</CardTitle>
        <Button variant="ghost" size="sm" onClick={onCancel}>
          <X className="h-4 w-4" />
        </Button>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Note Type Selection */}
        <div className="grid grid-cols-3 gap-2">
          <Button
            variant={noteType === 'text' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setNoteType('text')}
            className="flex items-center gap-2"
          >
            <Plus className="h-4 w-4" />
            Text
          </Button>
          <Button
            variant={noteType === 'voice' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setNoteType('voice')}
            className="flex items-center gap-2"
          >
            <Mic className="h-4 w-4" />
            Voice
          </Button>
          <Button
            variant={noteType === 'location' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setNoteType('location')}
            className="flex items-center gap-2"
          >
            <MapPin className="h-4 w-4" />
            Location
          </Button>
        </div>

        {/* Title Input */}
        <Input
          placeholder="Note title (optional)"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="text-base" // Prevents zoom on iOS
        />

        {/* Content Based on Type */}
        {noteType === 'text' && (
          <Textarea
            placeholder="Enter your note..."
            value={content}
            onChange={(e) => setContent(e.target.value)}
            rows={6}
            className="text-base resize-none"
          />
        )}

        {noteType === 'voice' && (
          <VoiceNoteRecorder
            onSave={(audioBlob, duration) => {
              setContent(`Voice note recorded (${Math.floor(duration / 60)}:${(duration % 60).toString().padStart(2, '0')})`);
            }}
            onCancel={onCancel}
          />
        )}

        {noteType === 'location' && (
          <LocationTracker
            clientId={clientId}
            projectId={projectId}
            onCheckIn={(data) => {
              setContent(`Location check-in: ${data.type}\nCoordinates: ${data.location.latitude.toFixed(6)}, ${data.location.longitude.toFixed(6)}`);
            }}
          />
        )}

        {/* Action Buttons */}
        {noteType === 'text' && (
          <div className="flex gap-2">
            <Button variant="outline" className="flex-1" onClick={onCancel}>
              Cancel
            </Button>
            <Button
              className="flex-1"
              onClick={handleSave}
              disabled={!content.trim()}
            >
              Save Note
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

interface QuickCallLogProps {
  onSave?: (data: any) => void;
  onCancel?: () => void;
  clientId?: string;
}

export function QuickCallLog({ onSave, onCancel, clientId }: QuickCallLogProps) {
  const [duration, setDuration] = useState('');
  const [outcome, setOutcome] = useState('');
  const [notes, setNotes] = useState('');
  const [followUpNeeded, setFollowUpNeeded] = useState(false);
  const isMobile = useIsMobile();

  if (!isMobile) return null;

  const handleSave = () => {
    onSave?.({
      type: 'call',
      subject: `Phone call - ${outcome || 'General discussion'}`,
      content: `Duration: ${duration} minutes\nOutcome: ${outcome}\nNotes: ${notes}\nFollow-up needed: ${followUpNeeded ? 'Yes' : 'No'}`,
      clientId,
    });
  };

  return (
    <Card className="fixed inset-4 z-50 max-h-[90vh] overflow-y-auto">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
        <CardTitle className="text-lg">Log Phone Call</CardTitle>
        <Button variant="ghost" size="sm" onClick={onCancel}>
          <X className="h-4 w-4" />
        </Button>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="text-sm font-medium mb-2 block">Duration (min)</label>
            <Input
              type="number"
              placeholder="15"
              value={duration}
              onChange={(e) => setDuration(e.target.value)}
              className="text-base"
            />
          </div>
          <div>
            <label className="text-sm font-medium mb-2 block">Outcome</label>
            <Select value={outcome} onValueChange={setOutcome}>
              <SelectTrigger className="text-base">
                <SelectValue placeholder="Select outcome" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="positive">Positive</SelectItem>
                <SelectItem value="neutral">Neutral</SelectItem>
                <SelectItem value="follow_up_needed">Follow-up Needed</SelectItem>
                <SelectItem value="no_answer">No Answer</SelectItem>
                <SelectItem value="left_voicemail">Left Voicemail</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <div>
          <label className="text-sm font-medium mb-2 block">Call Notes</label>
          <Textarea
            placeholder="What was discussed during the call?"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            rows={4}
            className="text-base resize-none"
          />
        </div>

        <div className="flex items-center gap-2">
          <input
            type="checkbox"
            id="followUp"
            checked={followUpNeeded}
            onChange={(e) => setFollowUpNeeded(e.target.checked)}
            className="w-4 h-4"
          />
          <label htmlFor="followUp" className="text-sm">Follow-up required</label>
        </div>

        <div className="flex gap-2">
          <Button variant="outline" className="flex-1" onClick={onCancel}>
            Cancel
          </Button>
          <Button
            className="flex-1"
            onClick={handleSave}
            disabled={!duration || !outcome}
          >
            Log Call
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}