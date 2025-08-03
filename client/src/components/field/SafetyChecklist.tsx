import { useState } from "react";
import { Shield, Camera, AlertTriangle, CheckCircle, X, Save, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";

interface SafetyItem {
  id: string;
  category: string;
  item: string;
  checked: boolean;
  required: boolean;
  notes: string;
  photoRequired: boolean;
  photoTaken: boolean;
  photoUrl?: string;
}

interface SafetyChecklistProps {
  clientId?: string;
  projectId?: string;
  onSave?: (checklistData: SafetyChecklistData) => void;
  onCancel?: () => void;
}

interface SafetyChecklistData {
  id: string;
  clientId?: string;
  projectId?: string;
  checklistType: string;
  items: SafetyItem[];
  overallStatus: 'pass' | 'fail' | 'conditional';
  inspector: string;
  inspectionDate: number;
  notes: string;
  signatures: string[];
}

const defaultSafetyItems: Omit<SafetyItem, 'id' | 'checked' | 'notes' | 'photoTaken' | 'photoUrl'>[] = [
  // Personal Protective Equipment
  { category: "PPE", item: "Hard hats worn by all personnel", required: true, photoRequired: false },
  { category: "PPE", item: "Safety glasses/goggles in use", required: true, photoRequired: false },
  { category: "PPE", item: "Steel-toed boots worn", required: true, photoRequired: false },
  { category: "PPE", item: "High-visibility vests", required: true, photoRequired: false },
  { category: "PPE", item: "Hearing protection available", required: false, photoRequired: false },
  
  // Site Safety
  { category: "Site Safety", item: "Work area properly barricaded", required: true, photoRequired: true },
  { category: "Site Safety", item: "Emergency exits clearly marked", required: true, photoRequired: false },
  { category: "Site Safety", item: "First aid kit accessible", required: true, photoRequired: false },
  { category: "Site Safety", item: "Fire extinguisher present", required: true, photoRequired: false },
  { category: "Site Safety", item: "Adequate lighting in work areas", required: true, photoRequired: false },
  
  // Equipment Safety
  { category: "Equipment", item: "All tools inspected before use", required: true, photoRequired: false },
  { category: "Equipment", item: "Power tools have safety guards", required: true, photoRequired: false },
  { category: "Equipment", item: "Extension cords in good condition", required: true, photoRequired: false },
  { category: "Equipment", item: "Ladders properly secured", required: true, photoRequired: true },
  { category: "Equipment", item: "Scaffolding inspected and tagged", required: false, photoRequired: true },
  
  // Material Safety
  { category: "Materials", item: "Material Safety Data Sheets available", required: true, photoRequired: false },
  { category: "Materials", item: "Proper ventilation for adhesives", required: true, photoRequired: false },
  { category: "Materials", item: "Materials stored safely", required: true, photoRequired: true },
  { category: "Materials", item: "Waste disposal containers available", required: true, photoRequired: false },
  
  // Environmental
  { category: "Environmental", item: "Weather conditions suitable", required: true, photoRequired: false },
  { category: "Environmental", item: "Slip/trip hazards addressed", required: true, photoRequired: true },
  { category: "Environmental", item: "Dust control measures in place", required: false, photoRequired: false },
];

export function SafetyChecklist({ clientId, projectId, onSave, onCancel }: SafetyChecklistProps) {
  const [checklistType, setChecklistType] = useState("pre_work");
  const [items, setItems] = useState<SafetyItem[]>(
    defaultSafetyItems.map(item => ({
      ...item,
      id: Date.now().toString() + Math.random(),
      checked: false,
      notes: "",
      photoTaken: false,
    }))
  );
  const [inspector, setInspector] = useState("");
  const [notes, setNotes] = useState("");
  const [customItem, setCustomItem] = useState("");
  const [customCategory, setCustomCategory] = useState("");

  const { toast } = useToast();
  const queryClient = useQueryClient();

  const categories = Array.from(new Set(items.map(item => item.category)));

  const updateItem = (id: string, updates: Partial<SafetyItem>) => {
    setItems(prev => prev.map(item => 
      item.id === id ? { ...item, ...updates } : item
    ));
  };

  const addCustomItem = () => {
    if (!customItem.trim()) return;

    const newItem: SafetyItem = {
      id: Date.now().toString() + Math.random(),
      category: customCategory || "Custom",
      item: customItem.trim(),
      checked: false,
      required: false,
      notes: "",
      photoRequired: false,
      photoTaken: false,
    };

    setItems(prev => [...prev, newItem]);
    setCustomItem("");
    setCustomCategory("");

    toast({
      title: "Item Added",
      description: "Custom safety item has been added to the checklist.",
    });
  };

  const removeItem = (id: string) => {
    setItems(prev => prev.filter(item => item.id !== id));
  };

  const takePhoto = (itemId: string) => {
    // In a real implementation, this would open the camera
    // For now, we'll simulate taking a photo
    updateItem(itemId, { photoTaken: true, photoUrl: `photo-${itemId}-${Date.now()}` });
    
    toast({
      title: "Photo Captured",
      description: "Safety verification photo has been taken.",
    });
  };

  const calculateStatus = (): 'pass' | 'fail' | 'conditional' => {
    const requiredItems = items.filter(item => item.required);
    const passedRequired = requiredItems.filter(item => item.checked);
    const totalItems = items.length;
    const passedItems = items.filter(item => item.checked);

    // Fail if any required items are not checked
    if (passedRequired.length < requiredItems.length) {
      return 'fail';
    }

    // Conditional if less than 90% of all items are checked
    if (passedItems.length / totalItems < 0.9) {
      return 'conditional';
    }

    return 'pass';
  };

  const saveChecklistMutation = useMutation({
    mutationFn: async (checklistData: Omit<SafetyChecklistData, 'id'>) => {
      const communicationData = {
        type: 'note',
        subject: `Safety Checklist: ${checklistType.replace('_', ' ').toUpperCase()}`,
        content: `Safety Inspection Completed
        
Inspector: ${checklistData.inspector}
Date: ${new Date(checklistData.inspectionDate).toLocaleString()}
Overall Status: ${checklistData.overallStatus.toUpperCase()}

Checklist Results:
${checklistData.items.map(item => 
  `${item.checked ? '✓' : '✗'} ${item.item} ${item.required ? '(Required)' : '(Optional)'}`
).join('\n')}

Failed Required Items:
${checklistData.items.filter(item => item.required && !item.checked).map(item => `• ${item.item}`).join('\n') || 'None'}

Notes: ${checklistData.notes || 'None'}`,
        clientId: checklistData.clientId,
        projectId: checklistData.projectId,
        metadata: {
          safetyChecklist: checklistData,
          checklistType: 'safety_inspection',
        }
      };
      
      return await apiRequest("/api/communications", "POST", communicationData);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/communications"] });
      toast({
        title: "Safety Checklist Saved",
        description: "Safety inspection has been logged successfully.",
      });
      onSave?.({
        id: Date.now().toString(),
        clientId,
        projectId,
        checklistType,
        items,
        overallStatus: calculateStatus(),
        inspector,
        inspectionDate: Date.now(),
        notes,
        signatures: [],
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to save safety checklist.",
        variant: "destructive",
      });
    },
  });

  const saveChecklist = () => {
    if (!inspector.trim()) {
      toast({
        title: "Inspector Required",
        description: "Please enter the inspector's name.",
        variant: "destructive",
      });
      return;
    }

    const requiredPhotoItems = items.filter(item => item.photoRequired && item.checked);
    const missingPhotos = requiredPhotoItems.filter(item => !item.photoTaken);

    if (missingPhotos.length > 0) {
      toast({
        title: "Photos Required",
        description: `Please take photos for: ${missingPhotos.map(item => item.item).join(', ')}`,
        variant: "destructive",
      });
      return;
    }

    const checklistData: Omit<SafetyChecklistData, 'id'> = {
      clientId,
      projectId,
      checklistType,
      items,
      overallStatus: calculateStatus(),
      inspector: inspector.trim(),
      inspectionDate: Date.now(),
      notes: notes.trim(),
      signatures: [],
    };

    saveChecklistMutation.mutate(checklistData);
  };

  const overallStatus = calculateStatus();
  const completionRate = (items.filter(item => item.checked).length / items.length) * 100;
  const requiredFailures = items.filter(item => item.required && !item.checked);

  return (
    <Card className="w-full max-w-4xl mx-auto">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
        <CardTitle className="flex items-center gap-2">
          <Shield className="h-5 w-5" />
          Safety Checklist
        </CardTitle>
        <Button variant="ghost" size="sm" onClick={onCancel}>
          <X className="h-4 w-4" />
        </Button>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Header Info */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <Label htmlFor="checklistType">Checklist Type</Label>
            <Select value={checklistType} onValueChange={setChecklistType}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="pre_work">Pre-Work Inspection</SelectItem>
                <SelectItem value="daily">Daily Safety Check</SelectItem>
                <SelectItem value="post_work">Post-Work Inspection</SelectItem>
                <SelectItem value="incident">Incident Investigation</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label htmlFor="inspector">Inspector Name *</Label>
            <Input
              id="inspector"
              value={inspector}
              onChange={(e) => setInspector(e.target.value)}
              placeholder="Enter inspector name"
              className="text-base"
            />
          </div>
        </div>

        {/* Status Overview */}
        <div className="grid grid-cols-3 gap-4">
          <Card>
            <CardContent className="p-4 text-center">
              <div className={`text-2xl font-bold ${
                overallStatus === 'pass' ? 'text-green-600' : 
                overallStatus === 'conditional' ? 'text-yellow-600' : 'text-red-600'
              }`}>
                {overallStatus.toUpperCase()}
              </div>
              <div className="text-sm text-gray-600">Overall Status</div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4 text-center">
              <div className="text-2xl font-bold text-blue-600">
                {completionRate.toFixed(0)}%
              </div>
              <div className="text-sm text-gray-600">Completion Rate</div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4 text-center">
              <div className="text-2xl font-bold text-red-600">
                {requiredFailures.length}
              </div>
              <div className="text-sm text-gray-600">Required Failures</div>
            </CardContent>
          </Card>
        </div>

        {/* Checklist Items by Category */}
        <div className="space-y-6">
          {categories.map(category => (
            <div key={category}>
              <h3 className="text-lg font-semibold text-gray-900 mb-3 flex items-center gap-2">
                {category}
                <Badge variant="outline">
                  {items.filter(item => item.category === category && item.checked).length}/
                  {items.filter(item => item.category === category).length}
                </Badge>
              </h3>
              
              <div className="space-y-3">
                {items.filter(item => item.category === category).map(item => (
                  <Card key={item.id} className={`${item.checked ? 'bg-green-50 border-green-200' : item.required ? 'bg-red-50 border-red-200' : 'bg-gray-50'}`}>
                    <CardContent className="p-4">
                      <div className="flex items-start gap-3">
                        <Checkbox
                          checked={item.checked}
                          onCheckedChange={(checked) => updateItem(item.id, { checked: !!checked })}
                          className="mt-1"
                        />
                        
                        <div className="flex-1 space-y-2">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="font-medium">{item.item}</span>
                            {item.required && (
                              <Badge variant="destructive" className="text-xs">Required</Badge>
                            )}
                            {item.photoRequired && (
                              <Badge variant="outline" className="text-xs">Photo Required</Badge>
                            )}
                            {item.checked ? (
                              <CheckCircle className="h-4 w-4 text-green-500" />
                            ) : item.required ? (
                              <AlertTriangle className="h-4 w-4 text-red-500" />
                            ) : null}
                          </div>

                          {/* Photo Section */}
                          {item.photoRequired && item.checked && (
                            <div className="flex items-center gap-2">
                              {item.photoTaken ? (
                                <Badge variant="default" className="text-xs">
                                  Photo Captured
                                </Badge>
                              ) : (
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={() => takePhoto(item.id)}
                                  className="text-xs"
                                >
                                  <Camera className="h-3 w-3 mr-1" />
                                  Take Photo
                                </Button>
                              )}
                            </div>
                          )}

                          {/* Notes */}
                          <Input
                            placeholder="Notes (optional)"
                            value={item.notes}
                            onChange={(e) => updateItem(item.id, { notes: e.target.value })}
                            className="text-sm"
                          />
                        </div>

                        {/* Remove custom item */}
                        {!item.required && (
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => removeItem(item.id)}
                            className="text-red-500 hover:text-red-700"
                          >
                            <X className="h-3 w-3" />
                          </Button>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* Add Custom Item */}
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2 mb-3">
              <Plus className="h-4 w-4" />
              <span className="font-medium">Add Custom Item</span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
              <Input
                placeholder="Category (optional)"
                value={customCategory}
                onChange={(e) => setCustomCategory(e.target.value)}
                className="text-sm"
              />
              <Input
                placeholder="Safety item description"
                value={customItem}
                onChange={(e) => setCustomItem(e.target.value)}
                className="text-sm"
              />
              <Button
                onClick={addCustomItem}
                disabled={!customItem.trim()}
                size="sm"
              >
                Add Item
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Overall Notes */}
        <div>
          <Label htmlFor="notes">Additional Notes</Label>
          <Textarea
            id="notes"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Any additional safety observations or concerns..."
            rows={3}
            className="text-base resize-none"
          />
        </div>

        {/* Action Buttons */}
        <div className="flex gap-2">
          <Button variant="outline" onClick={onCancel} className="flex-1">
            Cancel
          </Button>
          <Button 
            onClick={saveChecklist}
            disabled={saveChecklistMutation.isPending || !inspector.trim()}
            className="flex-1"
          >
            <Save className="h-4 w-4 mr-2" />
            {saveChecklistMutation.isPending ? 'Saving...' : 'Save Checklist'}
          </Button>
        </div>

        {/* Warnings */}
        {requiredFailures.length > 0 && (
          <div className="bg-red-50 border border-red-200 p-4 rounded-lg">
            <div className="flex items-center gap-2 text-red-800 font-medium mb-2">
              <AlertTriangle className="h-4 w-4" />
              Required Safety Items Failed
            </div>
            <ul className="text-sm text-red-700 space-y-1">
              {requiredFailures.map(item => (
                <li key={item.id}>• {item.item}</li>
              ))}
            </ul>
          </div>
        )}
      </CardContent>
    </Card>
  );
}