import { useState, useRef, useEffect } from "react";
import { Ruler, Calculator, Save, RotateCcw, Copy, Square, Triangle, Circle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";

interface Measurement {
  id: string;
  type: 'length' | 'area' | 'perimeter';
  shape: 'rectangle' | 'triangle' | 'circle' | 'custom';
  measurements: { [key: string]: number };
  result: number;
  unit: string;
  notes: string;
  timestamp: number;
}

interface MeasurementToolsProps {
  onSave?: (measurements: Measurement[]) => void;
  onCancel?: () => void;
  projectId?: string;
  clientId?: string;
}

export function MeasurementTools({ onSave, onCancel, projectId, clientId }: MeasurementToolsProps) {
  const [measurements, setMeasurements] = useState<Measurement[]>([]);
  const [activeTab, setActiveTab] = useState("calculator");
  const [unit, setUnit] = useState("ft");
  
  // Calculator state
  const [length, setLength] = useState("");
  const [width, setWidth] = useState("");
  const [height, setHeight] = useState("");
  const [radius, setRadius] = useState("");
  const [shape, setShape] = useState<'rectangle' | 'triangle' | 'circle'>('rectangle');
  const [notes, setNotes] = useState("");

  const { toast } = useToast();

  const unitConversions = {
    ft: { label: "Feet", toSqFt: 1, symbol: "ft" },
    in: { label: "Inches", toSqFt: 1/144, symbol: "in" },
    m: { label: "Meters", toSqFt: 10.764, symbol: "m" },
    cm: { label: "Centimeters", toSqFt: 0.001076, symbol: "cm" },
    yd: { label: "Yards", toSqFt: 9, symbol: "yd" }
  };

  const calculateArea = () => {
    const l = parseFloat(length) || 0;
    const w = parseFloat(width) || 0;
    const h = parseFloat(height) || 0;
    const r = parseFloat(radius) || 0;

    let area = 0;
    let measurementData: { [key: string]: number } = {};

    switch (shape) {
      case 'rectangle':
        area = l * w;
        measurementData = { length: l, width: w };
        break;
      case 'triangle':
        area = (l * h) / 2;
        measurementData = { base: l, height: h };
        break;
      case 'circle':
        area = Math.PI * r * r;
        measurementData = { radius: r };
        break;
    }

    // Convert to square feet for standardization
    const areaInSqFt = area * (unitConversions[unit as keyof typeof unitConversions]?.toSqFt || 1);

    return { area: areaInSqFt, originalArea: area, measurements: measurementData };
  };

  const calculatePerimeter = () => {
    const l = parseFloat(length) || 0;
    const w = parseFloat(width) || 0;
    const r = parseFloat(radius) || 0;

    let perimeter = 0;
    let measurementData: { [key: string]: number } = {};

    switch (shape) {
      case 'rectangle':
        perimeter = 2 * (l + w);
        measurementData = { length: l, width: w };
        break;
      case 'triangle':
        // Assuming equilateral triangle for simplicity
        perimeter = 3 * l;
        measurementData = { side: l };
        break;
      case 'circle':
        perimeter = 2 * Math.PI * r;
        measurementData = { radius: r };
        break;
    }

    const perimeterInFt = perimeter * (unitConversions[unit as keyof typeof unitConversions]?.toSqFt || 1);

    return { perimeter: perimeterInFt, originalPerimeter: perimeter, measurements: measurementData };
  };

  const addMeasurement = (type: 'area' | 'perimeter') => {
    if (type === 'area') {
      const calc = calculateArea();
      if (calc.originalArea <= 0) {
        toast({
          title: "Invalid Measurement",
          description: "Please enter valid dimensions for area calculation.",
          variant: "destructive",
        });
        return;
      }

      const measurement: Measurement = {
        id: Date.now().toString(),
        type: 'area',
        shape,
        measurements: calc.measurements,
        result: calc.area,
        unit: 'sq ft',
        notes: notes.trim(),
        timestamp: Date.now(),
      };

      setMeasurements(prev => [...prev, measurement]);
    } else {
      const calc = calculatePerimeter();
      if (calc.originalPerimeter <= 0) {
        toast({
          title: "Invalid Measurement",
          description: "Please enter valid dimensions for perimeter calculation.",
          variant: "destructive",
        });
        return;
      }

      const measurement: Measurement = {
        id: Date.now().toString(),
        type: 'perimeter',
        shape,
        measurements: calc.measurements,
        result: calc.perimeter,
        unit: 'ft',
        notes: notes.trim(),
        timestamp: Date.now(),
      };

      setMeasurements(prev => [...prev, measurement]);
    }

    // Clear form
    setLength("");
    setWidth("");
    setHeight("");
    setRadius("");
    setNotes("");

    toast({
      title: "Measurement Added",
      description: `${type.charAt(0).toUpperCase() + type.slice(1)} measurement has been saved.`,
    });
  };

  const deleteMeasurement = (id: string) => {
    setMeasurements(prev => prev.filter(m => m.id !== id));
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    toast({
      title: "Copied",
      description: "Measurement copied to clipboard.",
    });
  };

  const formatMeasurement = (measurement: Measurement) => {
    const { type, shape, measurements, result, unit, notes } = measurement;
    
    let description = `${shape.charAt(0).toUpperCase() + shape.slice(1)} ${type}: `;
    
    if (shape === 'rectangle') {
      description += `${measurements.length}${unitConversions[unit as keyof typeof unitConversions]?.symbol || 'ft'} × ${measurements.width}${unitConversions[unit as keyof typeof unitConversions]?.symbol || 'ft'}`;
    } else if (shape === 'triangle') {
      if (type === 'area') {
        description += `Base: ${measurements.base}${unitConversions[unit as keyof typeof unitConversions]?.symbol || 'ft'}, Height: ${measurements.height}${unitConversions[unit as keyof typeof unitConversions]?.symbol || 'ft'}`;
      } else {
        description += `Side: ${measurements.side}${unitConversions[unit as keyof typeof unitConversions]?.symbol || 'ft'}`;
      }
    } else if (shape === 'circle') {
      description += `Radius: ${measurements.radius}${unitConversions[unit as keyof typeof unitConversions]?.symbol || 'ft'}`;
    }
    
    description += ` = ${result.toFixed(2)} ${unit}`;
    
    if (notes) {
      description += ` (${notes})`;
    }
    
    return description;
  };

  const saveMeasurements = () => {
    if (measurements.length === 0) {
      toast({
        title: "No Measurements",
        description: "Please add at least one measurement before saving.",
        variant: "destructive",
      });
      return;
    }

    onSave?.(measurements);
  };

  const totalArea = measurements
    .filter(m => m.type === 'area')
    .reduce((sum, m) => sum + m.result, 0);

  const totalPerimeter = measurements
    .filter(m => m.type === 'perimeter')
    .reduce((sum, m) => sum + m.result, 0);

  return (
    <Card className="w-full max-w-4xl mx-auto">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
        <CardTitle className="flex items-center gap-2">
          <Ruler className="h-5 w-5" />
          Measurement Tools
        </CardTitle>
      </CardHeader>
      <CardContent>
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="calculator">Calculator</TabsTrigger>
            <TabsTrigger value="results">Results ({measurements.length})</TabsTrigger>
          </TabsList>

          <TabsContent value="calculator" className="space-y-6">
            {/* Unit Selection */}
            <div className="flex items-center gap-4">
              <Label>Unit:</Label>
              <Select value={unit} onValueChange={setUnit}>
                <SelectTrigger className="w-32">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(unitConversions).map(([key, value]) => (
                    <SelectItem key={key} value={key}>
                      {value.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Shape Selection */}
            <div className="space-y-2">
              <Label>Shape:</Label>
              <div className="grid grid-cols-3 gap-2">
                <Button
                  variant={shape === 'rectangle' ? 'default' : 'outline'}
                  onClick={() => setShape('rectangle')}
                  className="flex items-center gap-2"
                >
                  <Square className="h-4 w-4" />
                  Rectangle
                </Button>
                <Button
                  variant={shape === 'triangle' ? 'default' : 'outline'}
                  onClick={() => setShape('triangle')}
                  className="flex items-center gap-2"
                >
                  <Triangle className="h-4 w-4" />
                  Triangle
                </Button>
                <Button
                  variant={shape === 'circle' ? 'default' : 'outline'}
                  onClick={() => setShape('circle')}
                  className="flex items-center gap-2"
                >
                  <Circle className="h-4 w-4" />
                  Circle
                </Button>
              </div>
            </div>

            {/* Measurement Inputs */}
            <div className="grid grid-cols-2 gap-4">
              {shape === 'rectangle' && (
                <>
                  <div>
                    <Label htmlFor="length">Length ({unitConversions[unit as keyof typeof unitConversions]?.symbol})</Label>
                    <Input
                      id="length"
                      type="number"
                      value={length}
                      onChange={(e) => setLength(e.target.value)}
                      placeholder="0"
                      className="text-base"
                    />
                  </div>
                  <div>
                    <Label htmlFor="width">Width ({unitConversions[unit as keyof typeof unitConversions]?.symbol})</Label>
                    <Input
                      id="width"
                      type="number"
                      value={width}
                      onChange={(e) => setWidth(e.target.value)}
                      placeholder="0"
                      className="text-base"
                    />
                  </div>
                </>
              )}

              {shape === 'triangle' && (
                <>
                  <div>
                    <Label htmlFor="base">Base ({unitConversions[unit as keyof typeof unitConversions]?.symbol})</Label>
                    <Input
                      id="base"
                      type="number"
                      value={length}
                      onChange={(e) => setLength(e.target.value)}
                      placeholder="0"
                      className="text-base"
                    />
                  </div>
                  <div>
                    <Label htmlFor="height">Height ({unitConversions[unit as keyof typeof unitConversions]?.symbol})</Label>
                    <Input
                      id="height"
                      type="number"
                      value={height}
                      onChange={(e) => setHeight(e.target.value)}
                      placeholder="0"
                      className="text-base"
                    />
                  </div>
                </>
              )}

              {shape === 'circle' && (
                <div className="col-span-2">
                  <Label htmlFor="radius">Radius ({unitConversions[unit as keyof typeof unitConversions]?.symbol})</Label>
                  <Input
                    id="radius"
                    type="number"
                    value={radius}
                    onChange={(e) => setRadius(e.target.value)}
                    placeholder="0"
                    className="text-base"
                  />
                </div>
              )}
            </div>

            {/* Notes */}
            <div>
              <Label htmlFor="notes">Notes (optional)</Label>
              <Input
                id="notes"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="e.g., Main floor area, excluding closets"
                className="text-base"
              />
            </div>

            {/* Live Calculations */}
            {((shape === 'rectangle' && length && width) ||
              (shape === 'triangle' && length && height) ||
              (shape === 'circle' && radius)) && (
              <div className="bg-gray-50 p-4 rounded-lg space-y-2">
                <div className="font-medium">Live Calculations:</div>
                <div className="text-sm space-y-1">
                  <div>Area: {calculateArea().originalArea.toFixed(2)} {unit === 'ft' ? 'sq ft' : `sq ${unit}`}</div>
                  <div>Perimeter: {calculatePerimeter().originalPerimeter.toFixed(2)} {unitConversions[unit as keyof typeof unitConversions]?.symbol}</div>
                </div>
              </div>
            )}

            {/* Action Buttons */}
            <div className="flex gap-2">
              <Button
                onClick={() => addMeasurement('area')}
                disabled={!((shape === 'rectangle' && length && width) ||
                           (shape === 'triangle' && length && height) ||
                           (shape === 'circle' && radius))}
                className="flex-1"
              >
                <Calculator className="h-4 w-4 mr-2" />
                Add Area
              </Button>
              <Button
                onClick={() => addMeasurement('perimeter')}
                disabled={!((shape === 'rectangle' && length && width) ||
                           (shape === 'triangle' && length) ||
                           (shape === 'circle' && radius))}
                variant="outline"
                className="flex-1"
              >
                Add Perimeter
              </Button>
            </div>
          </TabsContent>

          <TabsContent value="results" className="space-y-4">
            {/* Summary */}
            {measurements.length > 0 && (
              <div className="grid grid-cols-2 gap-4">
                <Card>
                  <CardContent className="p-4">
                    <div className="text-2xl font-bold text-blue-600">
                      {totalArea.toFixed(2)}
                    </div>
                    <div className="text-sm text-gray-600">Total Area (sq ft)</div>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="p-4">
                    <div className="text-2xl font-bold text-green-600">
                      {totalPerimeter.toFixed(2)}
                    </div>
                    <div className="text-sm text-gray-600">Total Perimeter (ft)</div>
                  </CardContent>
                </Card>
              </div>
            )}

            {/* Measurements List */}
            <div className="space-y-2">
              {measurements.map((measurement) => (
                <Card key={measurement.id}>
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <div className="text-sm font-medium">
                          {formatMeasurement(measurement)}
                        </div>
                        <div className="text-xs text-gray-500">
                          {new Date(measurement.timestamp).toLocaleString()}
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge variant={measurement.type === 'area' ? 'default' : 'secondary'}>
                          {measurement.type}
                        </Badge>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => copyToClipboard(formatMeasurement(measurement))}
                        >
                          <Copy className="h-3 w-3" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => deleteMeasurement(measurement.id)}
                        >
                          <RotateCcw className="h-3 w-3" />
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}

              {measurements.length === 0 && (
                <div className="text-center py-8 text-gray-500">
                  No measurements added yet. Use the Calculator tab to add measurements.
                </div>
              )}
            </div>

            {/* Action Buttons */}
            {measurements.length > 0 && (
              <div className="flex gap-2">
                <Button variant="outline" onClick={onCancel} className="flex-1">
                  Cancel
                </Button>
                <Button onClick={saveMeasurements} className="flex-1">
                  <Save className="h-4 w-4 mr-2" />
                  Save Measurements
                </Button>
              </div>
            )}
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}