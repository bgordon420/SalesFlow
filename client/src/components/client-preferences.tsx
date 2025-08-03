import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { Save, MessageSquare, Phone, Mail, Calendar, DollarSign, Clock, MapPin, Users } from "lucide-react";
import type { ClientPreferences, InsertClientPreferences } from "@shared/schema";

interface ClientPreferencesProps {
  clientId: string;
}

export function ClientPreferences({ clientId }: ClientPreferencesProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [formData, setFormData] = useState<Partial<InsertClientPreferences>>({});

  const { data: preferences, isLoading } = useQuery({
    queryKey: [`/api/clients/${clientId}/preferences`],
  });

  const savePreferencesMutation = useMutation({
    mutationFn: async (data: InsertClientPreferences) => {
      return apiRequest(`/api/clients/${clientId}/preferences`, {
        method: "POST",
        body: JSON.stringify(data),
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/clients/${clientId}/preferences`] });
      toast({ title: "Preferences saved successfully" });
    },
    onError: () => {
      toast({ title: "Failed to save preferences", variant: "destructive" });
    },
  });

  useEffect(() => {
    if (preferences) {
      setFormData(preferences);
    }
  }, [preferences]);

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    
    const data: InsertClientPreferences = {
      clientId,
      preferredContactMethod: form.get("preferredContactMethod") as string,
      preferredMeetingDays: form.get("preferredMeetingDays") 
        ? (form.get("preferredMeetingDays") as string).split(",").map(d => d.trim()) 
        : [],
      preferredMeetingTimes: form.get("preferredMeetingTimes") as string,
      communicationFrequency: form.get("communicationFrequency") as string,
      budgetRange: form.get("budgetRange") as string,
      decisionMakers: form.get("decisionMakers") 
        ? (form.get("decisionMakers") as string).split(",").map(d => d.trim())
        : [],
      specialRequirements: form.get("specialRequirements") as string || null,
      preferredProducts: form.get("preferredProducts") 
        ? (form.get("preferredProducts") as string).split(",").map(p => p.trim())
        : [],
      timezone: form.get("timezone") as string,
      notes: form.get("notes") as string || null,
    };

    savePreferencesMutation.mutate(data);
  };

  if (isLoading) {
    return <div>Loading preferences...</div>;
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Users className="h-5 w-5" />
          Client Preferences
        </CardTitle>
        <CardDescription>
          Track important preferences and requirements for better client service
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Communication Preferences */}
          <div className="space-y-4">
            <h4 className="font-medium text-sm text-gray-800 flex items-center gap-2">
              <MessageSquare className="h-4 w-4" />
              Communication Preferences
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="preferredContactMethod">Preferred Contact Method</Label>
                <Select 
                  name="preferredContactMethod" 
                  defaultValue={preferences?.preferredContactMethod || "email"}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="email">
                      <span className="flex items-center gap-2">
                        <Mail className="h-4 w-4" />
                        Email
                      </span>
                    </SelectItem>
                    <SelectItem value="phone">
                      <span className="flex items-center gap-2">
                        <Phone className="h-4 w-4" />
                        Phone
                      </span>
                    </SelectItem>
                    <SelectItem value="text">
                      <span className="flex items-center gap-2">
                        <MessageSquare className="h-4 w-4" />
                        Text Message
                      </span>
                    </SelectItem>
                    <SelectItem value="in_person">
                      <span className="flex items-center gap-2">
                        <Users className="h-4 w-4" />
                        In Person
                      </span>
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="communicationFrequency">Communication Frequency</Label>
                <Select 
                  name="communicationFrequency" 
                  defaultValue={preferences?.communicationFrequency || "weekly"}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="daily">Daily</SelectItem>
                    <SelectItem value="weekly">Weekly</SelectItem>
                    <SelectItem value="biweekly">Bi-weekly</SelectItem>
                    <SelectItem value="monthly">Monthly</SelectItem>
                    <SelectItem value="as_needed">As Needed</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>

          {/* Meeting Preferences */}
          <div className="space-y-4">
            <h4 className="font-medium text-sm text-gray-800 flex items-center gap-2">
              <Calendar className="h-4 w-4" />
              Meeting Preferences
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label htmlFor="preferredMeetingDays">Preferred Meeting Days</Label>
                <Input
                  id="preferredMeetingDays"
                  name="preferredMeetingDays"
                  placeholder="Monday, Tuesday, Wednesday"
                  defaultValue={preferences?.preferredMeetingDays?.join(", ")}
                />
                <p className="text-xs text-gray-500">Comma separated</p>
              </div>
              <div className="space-y-2">
                <Label htmlFor="preferredMeetingTimes">Preferred Meeting Times</Label>
                <Input
                  id="preferredMeetingTimes"
                  name="preferredMeetingTimes"
                  placeholder="9:00 AM - 3:00 PM"
                  defaultValue={preferences?.preferredMeetingTimes || ""}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="timezone">Timezone</Label>
                <Select name="timezone" defaultValue={preferences?.timezone || "EST"}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="EST">Eastern (EST)</SelectItem>
                    <SelectItem value="CST">Central (CST)</SelectItem>
                    <SelectItem value="MST">Mountain (MST)</SelectItem>
                    <SelectItem value="PST">Pacific (PST)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>

          {/* Business Preferences */}
          <div className="space-y-4">
            <h4 className="font-medium text-sm text-gray-800 flex items-center gap-2">
              <DollarSign className="h-4 w-4" />
              Business Preferences
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="budgetRange">Typical Budget Range</Label>
                <Select name="budgetRange" defaultValue={preferences?.budgetRange || ""}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select budget range" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="under_25k">Under $25,000</SelectItem>
                    <SelectItem value="25k_50k">$25,000 - $50,000</SelectItem>
                    <SelectItem value="50k_100k">$50,000 - $100,000</SelectItem>
                    <SelectItem value="100k_250k">$100,000 - $250,000</SelectItem>
                    <SelectItem value="250k_500k">$250,000 - $500,000</SelectItem>
                    <SelectItem value="over_500k">Over $500,000</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="decisionMakers">Decision Makers</Label>
                <Input
                  id="decisionMakers"
                  name="decisionMakers"
                  placeholder="John Smith, Jane Doe"
                  defaultValue={preferences?.decisionMakers?.join(", ")}
                />
                <p className="text-xs text-gray-500">Comma separated names</p>
              </div>
            </div>
          </div>

          {/* Product Preferences */}
          <div className="space-y-4">
            <h4 className="font-medium text-sm text-gray-800">Product Preferences</h4>
            <div className="space-y-2">
              <Label htmlFor="preferredProducts">Preferred Products/Materials</Label>
              <Input
                id="preferredProducts"
                name="preferredProducts"
                placeholder="Luxury vinyl tile, Carpet, Hardwood"
                defaultValue={preferences?.preferredProducts?.join(", ")}
              />
              <p className="text-xs text-gray-500">Comma separated product types</p>
            </div>
          </div>

          {/* Special Requirements */}
          <div className="space-y-4">
            <h4 className="font-medium text-sm text-gray-800">Special Requirements</h4>
            <div className="space-y-2">
              <Label htmlFor="specialRequirements">Special Requirements</Label>
              <Textarea
                id="specialRequirements"
                name="specialRequirements"
                placeholder="Accessibility requirements, specific installation windows, etc."
                rows={3}
                defaultValue={preferences?.specialRequirements || ""}
              />
            </div>
          </div>

          {/* Additional Notes */}
          <div className="space-y-4">
            <h4 className="font-medium text-sm text-gray-800">Additional Notes</h4>
            <div className="space-y-2">
              <Label htmlFor="notes">General Notes</Label>
              <Textarea
                id="notes"
                name="notes"
                placeholder="Any other important preferences or notes..."
                rows={3}
                defaultValue={preferences?.notes || ""}
              />
            </div>
          </div>

          <div className="flex justify-end">
            <Button type="submit" disabled={savePreferencesMutation.isPending}>
              <Save className="mr-2 h-4 w-4" />
              {savePreferencesMutation.isPending ? "Saving..." : "Save Preferences"}
            </Button>
          </div>
        </form>

        {/* Display current preferences as badges */}
        {preferences && (
          <div className="mt-6 pt-6 border-t">
            <h5 className="font-medium text-sm mb-3">Current Preferences Summary</h5>
            <div className="flex flex-wrap gap-2">
              {preferences.preferredContactMethod && (
                <Badge variant="outline" className="flex items-center gap-1">
                  <MessageSquare className="h-3 w-3" />
                  Contact: {preferences.preferredContactMethod.replace('_', ' ')}
                </Badge>
              )}
              {preferences.communicationFrequency && (
                <Badge variant="outline" className="flex items-center gap-1">
                  <Clock className="h-3 w-3" />
                  Frequency: {preferences.communicationFrequency.replace('_', ' ')}
                </Badge>
              )}
              {preferences.budgetRange && (
                <Badge variant="outline" className="flex items-center gap-1">
                  <DollarSign className="h-3 w-3" />
                  Budget: {preferences.budgetRange.replace('_', ' - ').replace('k', 'K')}
                </Badge>
              )}
              {preferences.timezone && (
                <Badge variant="outline" className="flex items-center gap-1">
                  <MapPin className="h-3 w-3" />
                  Timezone: {preferences.timezone}
                </Badge>
              )}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}