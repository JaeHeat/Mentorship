import { useState, useRef, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { CheckCircle2, TrendingUp, Trash2, Eye, EyeOff } from "lucide-react";
import type { ChartAnnotationConfig } from "@shared/schema";

interface Annotation {
  id: string;
  type: 'support' | 'resistance' | 'trend_line' | 'pattern';
  y: number; // Y position as percentage
  color: string;
  label: string;
}

interface ChartAnnotationProps {
  config: ChartAnnotationConfig;
  onSubmit: (data: { annotations: Annotation[] }, score: number, maxScore: number) => void;
  existingAnswer?: { annotations: Annotation[] };
  isSubmitted?: boolean;
}

export function ChartAnnotation({
  config,
  onSubmit,
  existingAnswer,
  isSubmitted = false,
}: ChartAnnotationProps) {
  const [annotations, setAnnotations] = useState<Annotation[]>(existingAnswer?.annotations || []);
  const [selectedType, setSelectedType] = useState<'support' | 'resistance' | 'trend_line' | 'pattern'>('support');
  const [showGuide, setShowGuide] = useState(false);
  const canvasRef = useRef<HTMLDivElement>(null);

  const typeColors = {
    support: '#22c55e',
    resistance: '#ef4444',
    trend_line: '#3b82f6',
    pattern: '#a855f7',
  };

  const typeLabels = {
    support: 'Support',
    resistance: 'Resistance',
    trend_line: 'Trend Line',
    pattern: 'Pattern',
  };

  const handleCanvasClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (isSubmitted) return;
    
    const rect = canvasRef.current?.getBoundingClientRect();
    if (!rect) return;

    const y = ((e.clientY - rect.top) / rect.height) * 100;
    
    const newAnnotation: Annotation = {
      id: `${Date.now()}`,
      type: selectedType,
      y,
      color: typeColors[selectedType],
      label: typeLabels[selectedType],
    };

    setAnnotations([...annotations, newAnnotation]);
  };

  const removeAnnotation = (id: string) => {
    setAnnotations(annotations.filter((a) => a.id !== id));
  };

  const getAnnotationCount = (type: string) => {
    return annotations.filter((a) => a.type === type).length;
  };

  const getRequirementsMet = () => {
    const met = config.requiredAnnotations.filter((req) => {
      const count = getAnnotationCount(req.type);
      return count > 0;
    }).length;
    return met;
  };

  const isComplete = getRequirementsMet() === config.requiredAnnotations.length;
  const score = (getRequirementsMet() / config.requiredAnnotations.length) * 10;

  const handleSubmit = () => {
    onSubmit({ annotations }, score, 10);
  };

  return (
    <Card className="glass-strong border-primary/20" data-testid="card-chart-annotation">
      <CardHeader>
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-primary/10">
            <TrendingUp className="h-5 w-5 text-primary" />
          </div>
          <div className="flex-1">
            <CardTitle className="text-xl">Chart Analysis Assignment</CardTitle>
            <CardDescription>
              Identify and mark key levels on the {config.chartSymbol} chart
            </CardDescription>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setShowGuide(!showGuide)}
            data-testid="button-toggle-guide"
          >
            {showGuide ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        {showGuide && (
          <Card className="bg-primary/5 border-primary/20">
            <CardContent className="pt-6 space-y-2">
              <h4 className="font-semibold text-sm">Requirements:</h4>
              <ul className="space-y-1 text-sm text-muted-foreground">
                {config.requiredAnnotations.map((req, index) => (
                  <li key={index} className="flex items-center gap-2">
                    {getAnnotationCount(req.type) > 0 ? (
                      <CheckCircle2 className="h-3 w-3 text-green-500" />
                    ) : (
                      <div className="h-3 w-3 rounded-full border-2 border-muted-foreground/50" />
                    )}
                    <span className="capitalize">{req.type.replace('_', ' ')}</span>
                    <span>- {req.description}</span>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        )}

        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h4 className="font-semibold text-sm">Select Annotation Type:</h4>
            <Badge variant="outline" data-testid="badge-annotation-count">
              {annotations.length} annotations
            </Badge>
          </div>
          <Tabs value={selectedType} onValueChange={(v) => setSelectedType(v as any)}>
            <TabsList className="grid grid-cols-4 w-full">
              <TabsTrigger value="support" data-testid="tab-support">
                <div className="flex items-center gap-1.5">
                  <div className="h-2 w-2 rounded-full bg-green-500" />
                  Support
                </div>
              </TabsTrigger>
              <TabsTrigger value="resistance" data-testid="tab-resistance">
                <div className="flex items-center gap-1.5">
                  <div className="h-2 w-2 rounded-full bg-red-500" />
                  Resistance
                </div>
              </TabsTrigger>
              <TabsTrigger value="trend_line" data-testid="tab-trend">
                <div className="flex items-center gap-1.5">
                  <div className="h-2 w-2 rounded-full bg-blue-500" />
                  Trend
                </div>
              </TabsTrigger>
              <TabsTrigger value="pattern" data-testid="tab-pattern">
                <div className="flex items-center gap-1.5">
                  <div className="h-2 w-2 rounded-full bg-purple-500" />
                  Pattern
                </div>
              </TabsTrigger>
            </TabsList>
          </Tabs>
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">Click on the chart to add {typeLabels[selectedType]}</span>
            {!isSubmitted && annotations.length > 0 && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setAnnotations([])}
                data-testid="button-clear-all"
              >
                <Trash2 className="h-3 w-3 mr-1" />
                Clear All
              </Button>
            )}
          </div>
          <div
            ref={canvasRef}
            onClick={handleCanvasClick}
            className={`relative h-96 bg-gradient-to-b from-background via-background/95 to-background rounded-lg border-2 ${
              isSubmitted ? 'cursor-not-allowed opacity-75' : 'cursor-crosshair border-primary/50'
            } overflow-hidden`}
            data-testid="canvas-chart"
          >
            {/* Simulated price chart background */}
            <div className="absolute inset-0 opacity-20">
              <svg className="w-full h-full" viewBox="0 0 400 300" preserveAspectRatio="none">
                <polyline
                  points="0,250 50,200 100,180 150,220 200,150 250,130 300,170 350,120 400,100"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  className="text-primary"
                />
              </svg>
            </div>

            {/* Grid lines */}
            <div className="absolute inset-0">
              {[20, 40, 60, 80].map((percent) => (
                <div
                  key={percent}
                  className="absolute w-full border-t border-muted-foreground/10"
                  style={{ top: `${percent}%` }}
                />
              ))}
            </div>

            {/* Annotations */}
            {annotations.map((annotation) => (
              <div
                key={annotation.id}
                className="absolute w-full flex items-center group"
                style={{ top: `${annotation.y}%` }}
                data-testid={`annotation-${annotation.id}`}
              >
                <div
                  className="h-0.5 w-full"
                  style={{ backgroundColor: annotation.color }}
                />
                <Badge
                  variant="default"
                  className="absolute right-2 text-xs"
                  style={{ backgroundColor: annotation.color }}
                >
                  {annotation.label}
                </Badge>
                {!isSubmitted && (
                  <Button
                    variant="ghost"
                    size="sm"
                    className="absolute left-2 opacity-0 group-hover:opacity-100 transition-opacity h-6 w-6 p-0"
                    onClick={(e) => {
                      e.stopPropagation();
                      removeAnnotation(annotation.id);
                    }}
                    data-testid={`button-remove-${annotation.id}`}
                  >
                    <Trash2 className="h-3 w-3" />
                  </Button>
                )}
              </div>
            ))}
          </div>
        </div>

        <div className="flex gap-2 flex-wrap">
          {annotations.map((annotation) => (
            <Badge
              key={annotation.id}
              variant="outline"
              className="text-xs"
              style={{ borderColor: annotation.color, color: annotation.color }}
            >
              {annotation.label}
            </Badge>
          ))}
        </div>

        {!isSubmitted && (
          <Button
            onClick={handleSubmit}
            disabled={!isComplete}
            className="w-full glow-orange"
            data-testid="button-submit-chart"
          >
            {isComplete ? (
              <>
                <CheckCircle2 className="mr-2 h-4 w-4" />
                Submit Chart Analysis
              </>
            ) : (
              <>
                Complete All Requirements ({getRequirementsMet()}/{config.requiredAnnotations.length})
              </>
            )}
          </Button>
        )}

        {isSubmitted && (
          <div className="text-center py-3 text-sm text-muted-foreground">
            <CheckCircle2 className="h-5 w-5 mx-auto mb-2 text-green-500" />
            Chart analysis submitted successfully
          </div>
        )}
      </CardContent>
    </Card>
  );
}
