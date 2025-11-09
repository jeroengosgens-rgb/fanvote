import { useQuery } from "@tanstack/react-query";
import { Clock, Activity, Coffee, Target, ArrowLeftRight, Square, FileText } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useLanguage } from "@/contexts/LanguageContext";
import type { TimelineEvent } from "@shared/schema";

interface MatchTimelineProps {
  matchId: string;
}

export function MatchTimeline({ matchId }: MatchTimelineProps) {
  const { t } = useLanguage();

  const { data: events, isLoading } = useQuery<TimelineEvent[]>({
    queryKey: ["/api/matches", matchId, "timeline"],
    enabled: !!matchId,
  });

  const getEventIcon = (type: string) => {
    switch (type) {
      case "goal":
        return <Target className="h-4 w-4" />;
      case "substitution":
        return <ArrowLeftRight className="h-4 w-4" />;
      case "yellow_card":
        return <Square className="h-4 w-4 fill-current text-yellow-500" />;
      case "red_card":
        return <Square className="h-4 w-4 fill-current text-red-600" />;
      case "open_event":
        return <FileText className="h-4 w-4" />;
      case "halftime":
        return <Coffee className="h-4 w-4" />;
      case "start_first_half":
      case "start_second_half":
      case "end_first_half":
      case "end_match":
        return <Clock className="h-4 w-4" />;
      default:
        return <Activity className="h-4 w-4" />;
    }
  };

  const getEventLabel = (event: TimelineEvent) => {
    const baseLabel = t(`timeline.${event.type}`);
    
    if (event.type === "goal" && event.playerName) {
      const teamLabel = event.team ? t(`timeline.${event.team}`) : "";
      return `${baseLabel} - ${event.playerName} ${teamLabel ? `(${teamLabel})` : ""}`;
    }
    
    if (event.type === "substitution" && (event.playerIn || event.playerOut)) {
      return (
        <span>
          {baseLabel}
          {event.playerIn && (
            <span className="text-emerald-600 dark:text-emerald-400 ml-2">
              ▲ {event.playerIn}
            </span>
          )}
          {event.playerOut && (
            <span className="text-red-600 dark:text-red-400 ml-2">
              ▼ {event.playerOut}
            </span>
          )}
        </span>
      );
    }
    
    if ((event.type === "yellow_card" || event.type === "red_card") && event.playerName) {
      const teamLabel = event.team ? t(`timeline.${event.team}`) : "";
      return `${baseLabel} - ${event.playerName} ${teamLabel ? `(${teamLabel})` : ""}`;
    }
    
    if (event.type === "open_event" && event.description) {
      return (
        <span className="flex flex-col gap-1">
          <span className="font-semibold">{baseLabel}</span>
          <span className="text-sm font-normal opacity-90">{event.description}</span>
        </span>
      );
    }
    
    return baseLabel;
  };

  const getEventColor = (type: string) => {
    switch (type) {
      case "goal":
        return "bg-emerald-500/10 border-emerald-500/20 text-emerald-700 dark:text-emerald-400";
      case "substitution":
        return "bg-purple-500/10 border-purple-500/20 text-purple-700 dark:text-purple-400";
      case "yellow_card":
        return "bg-yellow-500/10 border-yellow-500/20 text-yellow-700 dark:text-yellow-400";
      case "red_card":
        return "bg-red-500/10 border-red-500/20 text-red-700 dark:text-red-400";
      case "open_event":
        return "bg-blue-500/10 border-blue-500/20 text-blue-700 dark:text-blue-400";
      case "halftime":
        return "bg-amber-500/10 border-amber-500/20 text-amber-700 dark:text-amber-400";
      case "start_first_half":
      case "start_second_half":
        return "bg-blue-500/10 border-blue-500/20 text-blue-700 dark:text-blue-400";
      case "end_first_half":
      case "end_match":
        return "bg-red-500/10 border-red-500/20 text-red-700 dark:text-red-400";
      default:
        return "bg-muted border-border text-muted-foreground";
    }
  };

  if (isLoading) {
    return null;
  }

  if (!events || events.length === 0) {
    return null;
  }

  const sortedEvents = [...events].sort((a, b) => {
    if (a.minute !== null && b.minute !== null) {
      return a.minute - b.minute;
    }
    const aTime = a.timestamp ? new Date(a.timestamp).getTime() : 0;
    const bTime = b.timestamp ? new Date(b.timestamp).getTime() : 0;
    return aTime - bTime;
  });

  return (
    <section>
      <h2 className="text-2xl font-bold mb-4" data-testid="text-timeline-title">
        {t("timeline.title")}
      </h2>
      <Card className="p-6">
        <div className="space-y-3">
          {sortedEvents.map((event, index) => (
            <div
              key={event.id}
              className="flex items-center gap-4"
              data-testid={`timeline-event-${event.id}`}
            >
              <div className="flex items-center justify-center min-w-12">
                {event.minute !== null && (
                  <Badge variant="outline" className="font-mono text-sm">
                    {event.minute}'
                  </Badge>
                )}
              </div>
              <div
                className={`flex items-center gap-3 px-4 py-2 rounded-md border flex-1 ${getEventColor(
                  event.type
                )}`}
              >
                {getEventIcon(event.type)}
                <span className="font-medium" data-testid={`text-event-label-${event.id}`}>
                  {getEventLabel(event)}
                </span>
              </div>
            </div>
          ))}
        </div>
      </Card>
    </section>
  );
}
