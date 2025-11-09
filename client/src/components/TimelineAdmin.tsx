import { useState, useMemo } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { useToast } from "@/hooks/use-toast";
import { useLanguage } from "@/contexts/LanguageContext";
import { apiRequest } from "@/lib/queryClient";
import type { TimelineEvent, Match, Player } from "@shared/schema";

interface TimelineAdminProps {
  matchId: string;
}

const EVENT_TYPES = [
  "start_first_half",
  "end_first_half",
  "halftime",
  "start_second_half",
  "end_match",
  "goal",
  "substitution",
  "yellow_card",
  "red_card",
  "open_event",
] as const;

export function TimelineAdmin({ matchId }: TimelineAdminProps) {
  const { t } = useLanguage();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  const [eventType, setEventType] = useState<string>("");
  const [minute, setMinute] = useState<string>("");
  const [team, setTeam] = useState<string>("");
  const [playerName, setPlayerName] = useState<string>("");
  const [assistPlayerName, setAssistPlayerName] = useState<string>("");
  const [playerIn, setPlayerIn] = useState<string>("");
  const [playerOut, setPlayerOut] = useState<string>("");
  const [description, setDescription] = useState<string>("");
  const [deleteEventId, setDeleteEventId] = useState<string | null>(null);

  const sortedEventTypes = useMemo(() => {
    return [...EVENT_TYPES].sort((a, b) => {
      const labelA = t(`timeline.${a}`);
      const labelB = t(`timeline.${b}`);
      return labelA.localeCompare(labelB);
    });
  }, [t]);

  const { data: user } = useQuery<{ id: string; role: string }>({
    queryKey: ["/api/auth/user"],
  });

  const { data: matchData } = useQuery<{ match: Match; players: Player[] }>({
    queryKey: ["/api/matches", matchId],
    enabled: !!matchId,
  });

  const { data: events } = useQuery<TimelineEvent[]>({
    queryKey: ["/api/matches", matchId, "timeline"],
    enabled: !!matchId,
  });

  const match = matchData?.match;
  const players = matchData?.players || [];

  // Filter players by selected team
  const availablePlayers = useMemo(() => {
    if (!team || !players) return [];
    return players.filter(player => player.team === team);
  }, [team, players]);

  // Filter assist players (exclude the goal scorer)
  const availableAssistPlayers = useMemo(() => {
    if (!playerName) return availablePlayers;
    return availablePlayers.filter(player => player.name !== playerName);
  }, [availablePlayers, playerName]);

  const createMutation = useMutation({
    mutationFn: async (eventData: {
      type: string;
      minute: number | null;
      team: string | null;
      playerName: string | null;
      assistPlayerName?: string | null;
      playerIn?: string | null;
      playerOut?: string | null;
      description?: string | null;
    }) => {
      return await apiRequest("POST", `/api/matches/${matchId}/timeline`, eventData);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/matches", matchId, "timeline"] });
      // Invalidate match data to update score display
      queryClient.invalidateQueries({ queryKey: ["/api/matches", matchId] });
      toast({
        title: t("timeline.eventAdded"),
        description: t("timeline.eventAddedDesc"),
      });
      setEventType("");
      setMinute("");
      setTeam("");
      setPlayerName("");
      setAssistPlayerName("");
      setPlayerIn("");
      setPlayerOut("");
      setDescription("");
    },
    onError: () => {
      toast({
        title: t("comment.error"),
        description: t("timeline.eventError"),
        variant: "destructive",
      });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (eventId: string) => {
      return await apiRequest("DELETE", `/api/timeline/${eventId}`, {});
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/matches", matchId, "timeline"] });
      // Invalidate match data to update score display
      queryClient.invalidateQueries({ queryKey: ["/api/matches", matchId] });
      toast({
        title: t("timeline.eventDeleted"),
        description: t("timeline.eventDeletedDesc"),
      });
      setDeleteEventId(null);
    },
    onError: () => {
      toast({
        title: t("comment.error"),
        description: t("comment.deleteError"),
        variant: "destructive",
      });
    },
  });

  if (!user) {
    return null;
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!eventType) {
      return;
    }

    const eventData = {
      type: eventType,
      minute: minute ? parseInt(minute, 10) : null,
      team: (eventType === "goal" || eventType === "substitution" || eventType === "yellow_card" || eventType === "red_card") && team ? team : null,
      playerName: (eventType === "goal" || eventType === "yellow_card" || eventType === "red_card") && playerName ? playerName : null,
      assistPlayerName: eventType === "goal" && assistPlayerName && assistPlayerName !== "__none__" ? assistPlayerName : null,
      playerIn: eventType === "substitution" && playerIn ? playerIn : null,
      playerOut: eventType === "substitution" && playerOut ? playerOut : null,
      description: eventType === "open_event" && description ? description : null,
    };

    createMutation.mutate(eventData);
  };

  const sortedEvents = events ? [...events].sort((a, b) => {
    if (a.minute !== null && b.minute !== null) {
      return b.minute - a.minute;
    }
    const aTime = a.timestamp ? new Date(a.timestamp).getTime() : 0;
    const bTime = b.timestamp ? new Date(b.timestamp).getTime() : 0;
    return bTime - aTime;
  }) : [];

  return (
    <Card className="p-6">
      <h3 className="text-lg font-semibold mb-4" data-testid="text-timeline-admin-title">
        {t("timeline.addEvent")}
      </h3>
      
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="eventType">{t("timeline.eventType")}</Label>
            <Select value={eventType} onValueChange={setEventType}>
              <SelectTrigger id="eventType" data-testid="select-event-type">
                <SelectValue placeholder={t("timeline.eventType")} />
              </SelectTrigger>
              <SelectContent>
                {sortedEventTypes.map((type) => (
                  <SelectItem key={type} value={type} data-testid={`option-event-type-${type}`}>
                    {t(`timeline.${type}`)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="minute">{t("timeline.minute")}</Label>
            <Input
              id="minute"
              type="number"
              min="0"
              max="120"
              value={minute}
              onChange={(e) => setMinute(e.target.value)}
              placeholder={t("timeline.minute")}
              data-testid="input-minute"
            />
          </div>

          {eventType === "goal" && match && (
            <>
              <div className="space-y-2">
                <Label htmlFor="team">{t("timeline.team")}</Label>
                <Select 
                  value={team} 
                  onValueChange={(value) => {
                    setTeam(value);
                    setPlayerName(""); // Reset player when team changes
                  }}
                >
                  <SelectTrigger id="team" data-testid="select-team">
                    <SelectValue placeholder={t("timeline.team")} />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="home" data-testid="option-team-home">
                      {match.homeTeam}
                    </SelectItem>
                    <SelectItem value="away" data-testid="option-team-away">
                      {match.awayTeam}
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="playerName">{t("timeline.playerName")}</Label>
                <Select 
                  value={playerName} 
                  onValueChange={setPlayerName}
                  disabled={!team || availablePlayers.length === 0}
                >
                  <SelectTrigger id="playerName" data-testid="select-player-name">
                    <SelectValue placeholder={
                      !team 
                        ? t("timeline.selectTeamFirst") 
                        : availablePlayers.length === 0 
                        ? t("timeline.noPlayers")
                        : t("timeline.playerName")
                    } />
                  </SelectTrigger>
                  <SelectContent>
                    {availablePlayers.map((player) => (
                      <SelectItem 
                        key={player.id} 
                        value={player.name}
                        data-testid={`option-player-${player.id}`}
                      >
                        {player.jerseyNumber ? `#${player.jerseyNumber} ` : ''}{player.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="assistPlayerName">{t("timeline.assist")} ({t("timeline.optional")})</Label>
                <Select 
                  value={assistPlayerName} 
                  onValueChange={setAssistPlayerName}
                  disabled={!team || availableAssistPlayers.length === 0}
                >
                  <SelectTrigger id="assistPlayerName" data-testid="select-assist-player-name">
                    <SelectValue placeholder={
                      !team 
                        ? t("timeline.selectTeamFirst") 
                        : availableAssistPlayers.length === 0 
                        ? t("timeline.noPlayers")
                        : t("timeline.assist")
                    } />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="__none__" data-testid="option-assist-none">
                      {t("timeline.noAssist")}
                    </SelectItem>
                    {availableAssistPlayers.map((player) => (
                      <SelectItem 
                        key={player.id} 
                        value={player.name}
                        data-testid={`option-assist-player-${player.id}`}
                      >
                        {player.jerseyNumber ? `#${player.jerseyNumber} ` : ''}{player.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </>
          )}

          {eventType === "substitution" && match && (
            <>
              <div className="space-y-2">
                <Label htmlFor="team">{t("timeline.team")}</Label>
                <Select 
                  value={team} 
                  onValueChange={(value) => {
                    setTeam(value);
                    setPlayerIn("");
                    setPlayerOut("");
                  }}
                >
                  <SelectTrigger id="team" data-testid="select-team">
                    <SelectValue placeholder={t("timeline.team")} />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="home" data-testid="option-team-home">
                      {match.homeTeam}
                    </SelectItem>
                    <SelectItem value="away" data-testid="option-team-away">
                      {match.awayTeam}
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="playerIn">{t("timeline.playerIn")}</Label>
                <Select 
                  value={playerIn} 
                  onValueChange={setPlayerIn}
                  disabled={!team || availablePlayers.length === 0}
                >
                  <SelectTrigger id="playerIn" data-testid="select-player-in">
                    <SelectValue placeholder={
                      !team 
                        ? t("timeline.selectTeamFirst") 
                        : availablePlayers.length === 0 
                        ? t("timeline.noPlayers")
                        : t("timeline.playerIn")
                    } />
                  </SelectTrigger>
                  <SelectContent>
                    {availablePlayers.map((player) => (
                      <SelectItem 
                        key={player.id} 
                        value={player.name}
                        data-testid={`option-player-in-${player.id}`}
                      >
                        {player.jerseyNumber ? `#${player.jerseyNumber} ` : ''}{player.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="playerOut">{t("timeline.playerOut")}</Label>
                <Select 
                  value={playerOut} 
                  onValueChange={setPlayerOut}
                  disabled={!team || availablePlayers.length === 0}
                >
                  <SelectTrigger id="playerOut" data-testid="select-player-out">
                    <SelectValue placeholder={
                      !team 
                        ? t("timeline.selectTeamFirst") 
                        : availablePlayers.length === 0 
                        ? t("timeline.noPlayers")
                        : t("timeline.playerOut")
                    } />
                  </SelectTrigger>
                  <SelectContent>
                    {availablePlayers.map((player) => (
                      <SelectItem 
                        key={player.id} 
                        value={player.name}
                        data-testid={`option-player-out-${player.id}`}
                      >
                        {player.jerseyNumber ? `#${player.jerseyNumber} ` : ''}{player.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </>
          )}

          {(eventType === "yellow_card" || eventType === "red_card") && match && (
            <>
              <div className="space-y-2">
                <Label htmlFor="team">{t("timeline.team")}</Label>
                <Select 
                  value={team} 
                  onValueChange={(value) => {
                    setTeam(value);
                    setPlayerName("");
                  }}
                >
                  <SelectTrigger id="team" data-testid="select-team">
                    <SelectValue placeholder={t("timeline.team")} />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="home" data-testid="option-team-home">
                      {match.homeTeam}
                    </SelectItem>
                    <SelectItem value="away" data-testid="option-team-away">
                      {match.awayTeam}
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="playerName">{t("timeline.playerName")}</Label>
                <Select 
                  value={playerName} 
                  onValueChange={setPlayerName}
                  disabled={!team || availablePlayers.length === 0}
                >
                  <SelectTrigger id="playerName" data-testid="select-player-name">
                    <SelectValue placeholder={
                      !team 
                        ? t("timeline.selectTeamFirst") 
                        : availablePlayers.length === 0 
                        ? t("timeline.noPlayers")
                        : t("timeline.playerName")
                    } />
                  </SelectTrigger>
                  <SelectContent>
                    {availablePlayers.map((player) => (
                      <SelectItem 
                        key={player.id} 
                        value={player.name}
                        data-testid={`option-player-${player.id}`}
                      >
                        {player.jerseyNumber ? `#${player.jerseyNumber} ` : ''}{player.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </>
          )}

          {eventType === "open_event" && (
            <div className="space-y-2 md:col-span-2">
              <Label htmlFor="description">{t("timeline.description")}</Label>
              <Textarea
                id="description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder={t("timeline.descriptionPlaceholder")}
                rows={4}
                maxLength={1000}
                data-testid="textarea-event-description"
              />
              <p className="text-xs text-muted-foreground">
                {description.length}/1000
              </p>
            </div>
          )}
        </div>

        <Button
          type="submit"
          disabled={!eventType || createMutation.isPending}
          className="w-full"
          data-testid="button-add-timeline-event"
        >
          <Plus className="h-4 w-4 mr-2" />
          {t("timeline.addEvent")}
        </Button>
      </form>

      {sortedEvents.length > 0 && (
        <div className="mt-6 space-y-2">
          <h4 className="font-medium text-sm text-muted-foreground">Recent Events</h4>
          {sortedEvents.map((event) => (
            <div
              key={event.id}
              className="flex items-center justify-between p-3 bg-muted/50 rounded-md"
              data-testid={`admin-event-${event.id}`}
            >
              <div className="flex items-center gap-3">
                {event.minute !== null && (
                  <span className="font-mono text-sm font-medium">{event.minute}'</span>
                )}
                <span className="text-sm">
                  {t(`timeline.${event.type}`)}
                  {event.playerName && ` - ${event.playerName}`}
                </span>
              </div>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setDeleteEventId(event.id)}
                data-testid={`button-delete-event-${event.id}`}
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          ))}
        </div>
      )}

      <AlertDialog open={!!deleteEventId} onOpenChange={(open) => !open && setDeleteEventId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t("common.delete")}</AlertDialogTitle>
            <AlertDialogDescription>
              {t("timeline.deleteConfirm")}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel data-testid="button-cancel-delete">
              {t("common.cancel")}
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={() => deleteEventId && deleteMutation.mutate(deleteEventId)}
              data-testid="button-confirm-delete"
            >
              {t("common.delete")}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </Card>
  );
}
