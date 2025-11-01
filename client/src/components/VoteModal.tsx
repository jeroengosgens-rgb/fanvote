import { useState } from "react";
import { X, Trophy, Medal, Award, Loader2 } from "lucide-react";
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
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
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
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedPlayers, setSelectedPlayers] = useState<{
    best: Player | null;
    secondBest: Player | null;
    thirdBest: Player | null;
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

  const homePlayers = matchData?.players.filter((p: Player) => p.team === "home") || [];
  const awayPlayers = matchData?.players.filter((p: Player) => p.team === "away") || [];

  const filterPlayers = (players: Player[]) => {
    if (!searchTerm) return players;
    return players.filter((player) =>
      player.name.toLowerCase().includes(searchTerm.toLowerCase())
    );
  };

  const handlePlayerClick = (player: Player) => {
    if (!selectedPlayers.best) {
      setSelectedPlayers({ ...selectedPlayers, best: player });
    } else if (!selectedPlayers.secondBest && player.id !== selectedPlayers.best.id) {
      setSelectedPlayers({ ...selectedPlayers, secondBest: player });
    } else if (
      !selectedPlayers.thirdBest &&
      player.id !== selectedPlayers.best.id &&
      player.id !== selectedPlayers.secondBest?.id
    ) {
      setSelectedPlayers({ ...selectedPlayers, thirdBest: player });
    }
  };

  const isSelected = (playerId: string) => {
    return (
      selectedPlayers.best?.id === playerId ||
      selectedPlayers.secondBest?.id === playerId ||
      selectedPlayers.thirdBest?.id === playerId
    );
  };

  const handleSubmit = async () => {
    if (selectedPlayers.best && selectedPlayers.secondBest && selectedPlayers.thirdBest) {
      try {
        await onSubmitVote(
          selectedPlayers.best.id,
          selectedPlayers.secondBest.id,
          selectedPlayers.thirdBest.id
        );
        handleReset();
        onClose();
      } catch (error) {
        console.error("Failed to submit vote:", error);
      }
    }
  };

  const handleReset = () => {
    setSelectedPlayers({ best: null, secondBest: null, thirdBest: null });
    setSearchTerm("");
  };

  const renderSlot = (
    type: "best" | "secondBest" | "thirdBest",
    icon: React.ReactNode,
    label: string,
    testId: string
  ) => {
    const player = selectedPlayers[type];
    return (
      <div className="flex-1">
        <div
          className={`border-2 rounded-lg p-4 ${
            player ? "border-primary bg-primary/5" : "border-dashed border-muted"
          }`}
        >
          <div className="flex items-center gap-2 mb-2">
            {icon}
            <span className="font-medium text-sm">{label}</span>
          </div>
          {player ? (
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Avatar className="h-8 w-8">
                  <AvatarImage src={player.photo || undefined} />
                  <AvatarFallback>{player.name[0]}</AvatarFallback>
                </Avatar>
                <div>
                  <div className="font-medium text-sm" data-testid={testId}>
                    {player.name}
                  </div>
                  <div className="text-xs text-muted-foreground">{player.position}</div>
                </div>
              </div>
              <Button
                variant="ghost"
                size="icon"
                className="h-6 w-6"
                onClick={() => setSelectedPlayers({ ...selectedPlayers, [type]: null })}
                data-testid={`button-remove-${type}`}
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
          ) : (
            <div className="text-sm text-muted-foreground">Selecteer een speler</div>
          )}
        </div>
      </div>
    );
  };

  const renderPlayerGrid = (players: Player[]) => {
    const filteredPlayers = filterPlayers(players);
    return (
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
        {filteredPlayers.map((player) => (
          <button
            key={player.id}
            onClick={() => handlePlayerClick(player)}
            disabled={isSelected(player.id)}
            className={`p-3 rounded-lg border text-left hover-elevate active-elevate-2 ${
              isSelected(player.id) ? "opacity-50 cursor-not-allowed" : ""
            }`}
            data-testid={`button-select-player-${player.id}`}
          >
            <div className="flex flex-col items-center gap-2">
              <Avatar className="h-16 w-16">
                <AvatarImage src={player.photo || undefined} />
                <AvatarFallback>{player.name[0]}</AvatarFallback>
              </Avatar>
              <div className="text-center">
                <div className="font-medium text-sm">{player.name}</div>
                <div className="text-xs text-muted-foreground">{player.position}</div>
              </div>
            </div>
          </button>
        ))}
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
        ) : (
        <div className="space-y-4 flex-1 overflow-hidden flex flex-col">
          <div className="flex flex-wrap gap-2">
            {renderSlot("best", <Trophy className="h-5 w-5 text-yellow-500" />, "Beste Speler", "text-best-player")}
            {renderSlot("secondBest", <Medal className="h-5 w-5 text-gray-400" />, "Tweede Beste", "text-second-best-player")}
            {renderSlot("thirdBest", <Award className="h-5 w-5 text-amber-700" />, "Derde Beste", "text-third-best-player")}
          </div>

          <Input
            placeholder="Zoek spelers..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            data-testid="input-search-players"
          />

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
              {renderPlayerGrid(homePlayers)}
            </TabsContent>
            <TabsContent value="away" className="flex-1 overflow-y-auto mt-4">
              {renderPlayerGrid(awayPlayers)}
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
