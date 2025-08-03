import { useState, useRef, useEffect } from "react";
import { Mic, MicOff, Play, Pause, Trash2, Send, Square } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { useToast } from "@/hooks/use-toast";

interface VoiceNoteRecorderProps {
  onSave?: (audioBlob: Blob, duration: number) => void;
  onCancel?: () => void;
  maxDuration?: number; // in seconds
}

export function VoiceNoteRecorder({ 
  onSave, 
  onCancel, 
  maxDuration = 300 // 5 minutes default
}: VoiceNoteRecorderProps) {
  const [isRecording, setIsRecording] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [duration, setDuration] = useState(0);
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  
  const mediaRecorder = useRef<MediaRecorder | null>(null);
  const audioPlayer = useRef<HTMLAudioElement | null>(null);
  const durationInterval = useRef<NodeJS.Timeout | null>(null);
  const chunks = useRef<Blob[]>([]);
  
  const { toast } = useToast();

  useEffect(() => {
    return () => {
      if (durationInterval.current) {
        clearInterval(durationInterval.current);
      }
      if (audioUrl) {
        URL.revokeObjectURL(audioUrl);
      }
    };
  }, [audioUrl]);

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      
      mediaRecorder.current = new MediaRecorder(stream);
      chunks.current = [];
      
      mediaRecorder.current.ondataavailable = (event) => {
        if (event.data.size > 0) {
          chunks.current.push(event.data);
        }
      };
      
      mediaRecorder.current.onstop = () => {
        const blob = new Blob(chunks.current, { type: 'audio/webm' });
        setAudioBlob(blob);
        setAudioUrl(URL.createObjectURL(blob));
        
        // Stop all tracks to release microphone
        stream.getTracks().forEach(track => track.stop());
      };
      
      mediaRecorder.current.start();
      setIsRecording(true);
      setDuration(0);
      
      // Start duration counter
      durationInterval.current = setInterval(() => {
        setDuration(prev => {
          const newDuration = prev + 1;
          if (newDuration >= maxDuration) {
            stopRecording();
            toast({
              title: "Recording Complete",
              description: `Maximum duration of ${Math.floor(maxDuration / 60)} minutes reached.`,
            });
          }
          return newDuration;
        });
      }, 1000);
      
    } catch (error) {
      console.error('Error accessing microphone:', error);
      toast({
        title: "Microphone Error",
        description: "Could not access microphone. Please check permissions.",
        variant: "destructive",
      });
    }
  };

  const stopRecording = () => {
    if (mediaRecorder.current && isRecording) {
      mediaRecorder.current.stop();
      setIsRecording(false);
      setIsPaused(false);
      
      if (durationInterval.current) {
        clearInterval(durationInterval.current);
      }
    }
  };

  const pauseRecording = () => {
    if (mediaRecorder.current && isRecording) {
      mediaRecorder.current.pause();
      setIsPaused(true);
      
      if (durationInterval.current) {
        clearInterval(durationInterval.current);
      }
    }
  };

  const resumeRecording = () => {
    if (mediaRecorder.current && isPaused) {
      mediaRecorder.current.resume();
      setIsPaused(false);
      
      // Resume duration counter
      durationInterval.current = setInterval(() => {
        setDuration(prev => {
          const newDuration = prev + 1;
          if (newDuration >= maxDuration) {
            stopRecording();
          }
          return newDuration;
        });
      }, 1000);
    }
  };

  const playAudio = () => {
    if (audioUrl && audioPlayer.current) {
      audioPlayer.current.play();
      setIsPlaying(true);
    }
  };

  const pauseAudio = () => {
    if (audioPlayer.current) {
      audioPlayer.current.pause();
      setIsPlaying(false);
    }
  };

  const deleteRecording = () => {
    setAudioBlob(null);
    if (audioUrl) {
      URL.revokeObjectURL(audioUrl);
      setAudioUrl(null);
    }
    setDuration(0);
    setIsPlaying(false);
  };

  const saveRecording = () => {
    if (audioBlob && onSave) {
      onSave(audioBlob, duration);
    }
  };

  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const progressPercentage = (duration / maxDuration) * 100;

  return (
    <Card className="w-full max-w-md mx-auto">
      <CardContent className="p-6">
        <div className="space-y-4">
          {/* Duration and Progress */}
          <div className="text-center">
            <div className="text-2xl font-mono font-bold text-primary">
              {formatDuration(duration)}
            </div>
            <Progress value={progressPercentage} className="mt-2" />
            <div className="text-xs text-muted-foreground mt-1">
              Max: {formatDuration(maxDuration)}
            </div>
          </div>

          {/* Recording Controls */}
          {!audioBlob && (
            <div className="flex justify-center gap-4">
              {!isRecording ? (
                <Button
                  size="lg"
                  className="rounded-full w-16 h-16 bg-red-500 hover:bg-red-600"
                  onClick={startRecording}
                >
                  <Mic className="h-6 w-6" />
                </Button>
              ) : (
                <>
                  {isPaused ? (
                    <Button
                      size="lg"
                      className="rounded-full w-16 h-16 bg-green-500 hover:bg-green-600"
                      onClick={resumeRecording}
                    >
                      <Mic className="h-6 w-6" />
                    </Button>
                  ) : (
                    <Button
                      size="lg"
                      className="rounded-full w-16 h-16 bg-yellow-500 hover:bg-yellow-600"
                      onClick={pauseRecording}
                    >
                      <MicOff className="h-6 w-6" />
                    </Button>
                  )}
                  <Button
                    size="lg"
                    className="rounded-full w-16 h-16 bg-red-500 hover:bg-red-600"
                    onClick={stopRecording}
                  >
                    <Square className="h-6 w-6" />
                  </Button>
                </>
              )}
            </div>
          )}

          {/* Playback Controls */}
          {audioBlob && (
            <>
              <audio
                ref={audioPlayer}
                src={audioUrl || undefined}
                onEnded={() => setIsPlaying(false)}
                className="hidden"
              />
              
              <div className="flex justify-center gap-4">
                <Button
                  size="lg"
                  variant="outline"
                  className="rounded-full w-12 h-12"
                  onClick={isPlaying ? pauseAudio : playAudio}
                >
                  {isPlaying ? (
                    <Pause className="h-5 w-5" />
                  ) : (
                    <Play className="h-5 w-5" />
                  )}
                </Button>
                
                <Button
                  size="lg"
                  variant="outline"
                  className="rounded-full w-12 h-12"
                  onClick={deleteRecording}
                >
                  <Trash2 className="h-5 w-5" />
                </Button>
              </div>

              {/* Action Buttons */}
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  className="flex-1"
                  onClick={onCancel}
                >
                  Cancel
                </Button>
                <Button
                  className="flex-1"
                  onClick={saveRecording}
                >
                  <Send className="h-4 w-4 mr-2" />
                  Save Note
                </Button>
              </div>
            </>
          )}

          {/* Status Indicator */}
          {isRecording && (
            <div className="flex items-center justify-center gap-2 text-red-500">
              <div className="w-3 h-3 bg-red-500 rounded-full animate-pulse" />
              <span className="text-sm font-medium">
                {isPaused ? "Recording Paused" : "Recording..."}
              </span>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}