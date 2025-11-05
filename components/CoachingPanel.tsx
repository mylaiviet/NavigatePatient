'use client';

import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Lightbulb, AlertCircle, CheckCircle2 } from "lucide-react";
import { useWebSocketContext } from "@/contexts/WebSocketContext";

interface CoachingSuggestion {
  type: 'tip' | 'alert' | 'success';
  message: string;
  priority: 'high' | 'medium' | 'low';
  sentiment: 'positive' | 'neutral' | 'negative';
}

export const CoachingPanel = () => {
  const { coachingTips } = useWebSocketContext();

  const getIcon = (type: string) => {
    switch (type) {
      case 'alert':
        return <AlertCircle className="h-4 w-4" />;
      case 'success':
        return <CheckCircle2 className="h-4 w-4" />;
      default:
        return <Lightbulb className="h-4 w-4" />;
    }
  };

  const getTypeFromSentiment = (sentiment: string): 'tip' | 'alert' | 'success' => {
    if (sentiment === 'positive') return 'success';
    if (sentiment === 'negative') return 'alert';
    return 'tip';
  };

  const getBadgeVariant = (priority: string) => {
    switch (priority) {
      case 'high':
        return 'destructive';
      case 'medium':
        return 'default';
      default:
        return 'secondary';
    }
  };

  // Convert coaching tips to suggestions format
  const suggestions: CoachingSuggestion[] = coachingTips.map(tip => ({
    type: getTypeFromSentiment(tip.sentiment),
    message: tip.text,
    priority: tip.priority || (tip.sentiment === 'negative' ? 'high' : tip.sentiment === 'positive' ? 'low' : 'medium'),
    sentiment: tip.sentiment,
  }));

  return (
    <div className="space-y-3">
      <h3 className="text-lg font-semibold text-foreground flex items-center gap-2">
        <Lightbulb className="h-5 w-5 text-primary" />
        AI Coaching Suggestions
      </h3>
      <div className="space-y-2">
        {suggestions.length === 0 ? (
          <Card className="p-4 border-l-4 border-l-muted bg-card/50">
            <p className="text-sm text-muted-foreground italic">
              Coaching tips will appear here as the conversation progresses...
            </p>
          </Card>
        ) : (
          suggestions.map((suggestion, index) => (
            <Card 
              key={index} 
              className="p-4 border-l-4 border-l-primary bg-card/50 backdrop-blur-sm transition-all hover:shadow-md animate-in slide-in-from-right duration-300"
              style={{ animationDelay: `${index * 100}ms` }}
            >
              <div className="flex items-start gap-3">
                <div className="mt-0.5 text-primary">
                  {getIcon(suggestion.type)}
                </div>
                <div className="flex-1 space-y-2">
                  <div className="flex items-center gap-2">
                    <Badge variant={getBadgeVariant(suggestion.priority)} className="text-xs">
                      {suggestion.priority.toUpperCase()}
                    </Badge>
                  </div>
                  <p className="text-sm text-foreground/90 leading-relaxed">
                    {suggestion.message}
                  </p>
                </div>
              </div>
            </Card>
          ))
        )}
      </div>
    </div>
  );
};

