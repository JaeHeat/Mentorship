import { AlertCircle, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

interface QueryErrorStateProps {
  error: Error | null;
  onRetry?: () => void;
  title?: string;
  description?: string;
}

export function QueryErrorState({ 
  error, 
  onRetry, 
  title = "Failed to load data",
  description = "An error occurred while fetching your data. Please try again."
}: QueryErrorStateProps) {
  return (
    <div className="flex items-center justify-center min-h-[400px] p-4">
      <Card className="w-full max-w-md">
        <CardHeader>
          <div className="flex items-center gap-2 text-destructive">
            <AlertCircle className="h-5 w-5" />
            <CardTitle>{title}</CardTitle>
          </div>
          <CardDescription>{description}</CardDescription>
        </CardHeader>
        
        {error && (
          <CardContent>
            <div className="rounded-md bg-muted p-3">
              <p className="text-sm text-muted-foreground font-mono">
                {error.message}
              </p>
            </div>
            
            {onRetry && (
              <Button 
                onClick={onRetry} 
                variant="default" 
                className="mt-4 w-full"
                data-testid="button-retry"
              >
                <RefreshCw className="mr-2 h-4 w-4" />
                Try Again
              </Button>
            )}
          </CardContent>
        )}
      </Card>
    </div>
  );
}
