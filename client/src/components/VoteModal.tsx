import { useState } from "react";
import { Trophy, Medal, Award, Loader2 } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import type { Player } from "@shared/schema";

interface VoteModalProps {
  open: boolean;
  onClose: () => void;
  matchId: string;
  homeTeam: string;
  awayTeam: string;
  onSubmitVote: (bestId: string, secondBestId: string, thirdBestId: string) => Promise<void>;
}

export default function VoteModal({
  open,
  onClose,
  matchId,
  homeTeam,
  awayTeam,
  onSubmitVote,
}: VoteModalProps) {
  const { toast } = useToast();
  const [selectedPlayers, setSelectedPlayers] = useState<{
    best: string | null;
    secondBest: string | null;
    thirdBest: string | null;
  }>({
    best: null,
    secondBest: null,
    thirdBest: null,
  });

  // Fetch players for this match
  const { data: matchData, isLoading } = useQuery({
    queryKey: ["/api/matches", matchId],
    queryFn: async () => {
      const response = await fetch(`/api/matches/${matchId}`);
      if (!response.ok) throw new Error("Failed to fetch match data");
      return response.json();
    },
    enabled: open && !!matchId,
  });

  const allPlayers = matchData?.players || [];
  const homePlayers = allPlayers.filter((p: Player) => p.team === "home");
  const awayPlayers = allPlayers.filter((p: Player) => p.team === "away");

  // Check if voting is still open
  const checkVotingOpen = (): boolean => {
    if (!matchData?.match?.matchDateTime) {
      return true; // Allow voting for legacy matches without datetime
    }
    
    const now = new Date();
    const matchStart = new Date(matchData.match.matchDateTime);
    const votingDeadline = new Date(matchStart.getTime() + 3 * 60 * 60 * 1000); // Match + 2h + 1h grace
    
    return now >= matchStart && now < votingDeadline;
  };

  const votingOpen = checkVotingOpen();

  const handleVoteChange = (playerId: string, position: "best" | "secondBest" | "thirdBest") => {
    // Clear this position if another player had it
    const newSelection = { ...selectedPlayers };
    
    // Remove this playerId from any other positions
    Object.keys(newSelection).forEach((key) => {
      if (newSelection[key as keyof typeof newSelection] === playerId && key !== position) {
        newSelection[key as keyof typeof newSelection] = null;
      }
    });
    
    // Set the new position
    newSelection[position] = playerId;
    setSelectedPlayers(newSelection);
  };

  const getPlayerVotePosition = (playerId: string): "best" | "secondBest" | "thirdBest" | null => {
    if (selectedPlayers.best === playerId) return "best";
    if (selectedPlayers.secondBest === playerId) return "secondBest";
    if (selectedPlayers.thirdBest === playerId) return "thirdBest";
    return null;
  };

  const handleSubmit = async () => {
    if (selectedPlayers.best && selectedPlayers.secondBest && selectedPlayers.thirdBest) {
      try {
        await onSubmitVote(
          selectedPlayers.best,
          selectedPlayers.secondBest,
          selectedPlayers.thirdBest
        );
        toast({
          title: "Stem Succesvol!",
          description: "Je stem is geregistreerd. Bedankt voor het stemmen!",
        });
        handleReset();
        onClose();
      } catch (error) {
        console.error("Failed to submit vote:", error);
        const errorMessage = error instanceof Error ? error.message : "Er is een fout opgetreden bij het stemmen";
        toast({
          variant: "destructive",
          title: "Stemmen Mislukt",
          description: errorMessage,
        });
      }
    }
  };

  const handleReset = () => {
    setSelectedPlayers({ best: null, secondBest: null, thirdBest: null });
  };

  const renderPlayersList = (players: Player[]) => {
    return (
      <div className="space-y-2">
        {players.map((player) => {
          const votePosition = getPlayerVotePosition(player.id);
          return (
            <div
              key={player.id}
              className={`border rounded-lg p-3 ${
                votePosition ? "border-primary bg-primary/5" : "border-muted"
              }`}
            >
              <div className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-3 flex-1 min-w-0">
                  <Avatar className="h-12 w-12 flex-shrink-0">
                    <AvatarImage src={player.photo || undefined} />
                    <AvatarFallback>{player.name[0]}</AvatarFallback>
                  </Avatar>
                  <div className="flex-1 min-w-0">
                    <div className="font-medium truncate flex items-center gap-2" data-testid={`player-name-${player.id}`}>
                      {player.jerseyNumber && (
                        <span className="inline-flex items-center justify-center min-w-[24px] h-6 px-1.5 bg-primary/10 text-primary rounded text-xs font-bold">
                          {player.jerseyNumber}
                        </span>
                      )}
                      <span>{player.name}</span>
                    </div>
                    <div className="text-xs text-muted-foreground truncate">
                      {player.position}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-4 flex-shrink-0">
                  <div className="flex items-center gap-1">
                    <input
                      type="radio"
                      id={`${player.id}-best`}
                      name={`vote-best`}
                      checked={selectedPlayers.best === player.id}
                      onChange={() => handleVoteChange(player.id, "best")}
                      className="w-5 h-5 cursor-pointer accent-yellow-500"
                      data-testid={`radio-best-${player.id}`}
                    />
                    <Label 
                      htmlFor={`${player.id}-best`} 
                      className="cursor-pointer text-xs flex items-center gap-1"
                    >
                      <Trophy className="h-4 w-4 text-yellow-500" />
                      <span className="hidden sm:inline">1e</span>
                    </Label>
                  </div>
                  <div className="flex items-center gap-1">
                    <input
                      type="radio"
                      id={`${player.id}-second`}
                      name={`vote-second`}
                      checked={selectedPlayers.secondBest === player.id}
                      onChange={() => handleVoteChange(player.id, "secondBest")}
                      className="w-5 h-5 cursor-pointer accent-gray-400"
                      data-testid={`radio-second-${player.id}`}
                    />
                    <Label 
                      htmlFor={`${player.id}-second`} 
                      className="cursor-pointer text-xs flex items-center gap-1"
                    >
                      <Medal className="h-4 w-4 text-gray-400" />
                      <span className="hidden sm:inline">2e</span>
                    </Label>
                  </div>
                  <div className="flex items-center gap-1">
                    <input
                      type="radio"
                      id={`${player.id}-third`}
                      name={`vote-third`}
                      checked={selectedPlayers.thirdBest === player.id}
                      onChange={() => handleVoteChange(player.id, "thirdBest")}
                      className="w-5 h-5 cursor-pointer accent-amber-700"
                      data-testid={`radio-third-${player.id}`}
                    />
                    <Label 
                      htmlFor={`${player.id}-third`} 
                      className="cursor-pointer text-xs flex items-center gap-1"
                    >
                      <Award className="h-4 w-4 text-amber-700" />
                      <span className="hidden sm:inline">3e</span>
                    </Label>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    );
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-hidden flex flex-col">
        <DialogHeader>
          <DialogTitle data-testid="text-vote-title">Stem op Jouw Top 3 Spelers</DialogTitle>
          <DialogDescription data-testid="text-vote-description">
            Selecteer je beste, tweede beste en derde beste speler van beide teams
          </DialogDescription>
        </DialogHeader>

        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
            <span className="ml-3 text-muted-foreground">Spelers laden...</span>
          </div>
        ) : !votingOpen ? (
          <div className="flex flex-col items-center justify-center py-12 px-4 text-center">
            <div className="bg-destructive/10 border border-destructive/20 rounded-lg p-6 max-w-md">
              <h3 className="text-lg font-semibold text-destructive mb-2">Stemmen Gesloten</h3>
              <p className="text-sm text-muted-foreground">
                Het stemmen voor deze wedstrijd is gesloten. Stemmen sluit 1 uur na het einde van de wedstrijd.
              </p>
            </div>
          </div>
        ) : (
        <div className="space-y-4 flex-1 overflow-hidden flex flex-col">
          <div className="bg-muted/50 rounded-lg p-4 space-y-2">
            <div className="font-semibold text-sm">Jouw keuze:</div>
            <div className="flex flex-wrap gap-4 text-sm">
              <div className="flex items-center gap-2">
                <Trophy className="h-4 w-4 text-yellow-500" />
                <span className="text-muted-foreground">
                  1e: {selectedPlayers.best ? allPlayers.find((p: Player) => p.id === selectedPlayers.best)?.name : "-"}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <Medal className="h-4 w-4 text-gray-400" />
                <span className="text-muted-foreground">
                  2e: {selectedPlayers.secondBest ? allPlayers.find((p: Player) => p.id === selectedPlayers.secondBest)?.name : "-"}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <Award className="h-4 w-4 text-amber-700" />
                <span className="text-muted-foreground">
                  3e: {selectedPlayers.thirdBest ? allPlayers.find((p: Player) => p.id === selectedPlayers.thirdBest)?.name : "-"}
                </span>
              </div>
            </div>
          </div>

          <Tabs defaultValue="home" className="flex-1 overflow-hidden flex flex-col">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="home" data-testid="tab-home-team">
                {homeTeam}
              </TabsTrigger>
              <TabsTrigger value="away" data-testid="tab-away-team">
                {awayTeam}
              </TabsTrigger>
            </TabsList>
            <TabsContent value="home" className="flex-1 overflow-y-auto mt-4">
              {renderPlayersList(homePlayers)}
            </TabsContent>
            <TabsContent value="away" className="flex-1 overflow-y-auto mt-4">
              {renderPlayersList(awayPlayers)}
            </TabsContent>
          </Tabs>

          <div className="flex gap-2 pt-4 border-t">
            <Button variant="outline" onClick={handleReset} data-testid="button-reset">
              Opnieuw
            </Button>
            <Button
              className="flex-1"
              onClick={handleSubmit}
              disabled={!selectedPlayers.best || !selectedPlayers.secondBest || !selectedPlayers.thirdBest}
              data-testid="button-submit-vote"
            >
              Stem Bevestigen
            </Button>
          </div>
        </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
