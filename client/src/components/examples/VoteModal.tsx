import { useState } from "react";
import VoteModal from "../VoteModal";
import { Button } from "@/components/ui/button";
import playerPhoto from "@assets/generated_images/Football_player_headshot_96b8b310.png";

export default function VoteModalExample() {
  const [open, setOpen] = useState(false);

  const mockHomePlayers = [
    { id: "h1", matchId: "1", name: "John Smith", position: "Forward", team: "home", photo: playerPhoto },
    { id: "h2", matchId: "1", name: "Mike Johnson", position: "Midfielder", team: "home", photo: null },
    { id: "h3", matchId: "1", name: "David Lee", position: "Defender", team: "home", photo: playerPhoto },
    { id: "h4", matchId: "1", name: "Chris Brown", position: "Goalkeeper", team: "home", photo: null },
    { id: "h5", matchId: "1", name: "Tom Wilson", position: "Forward", team: "home", photo: playerPhoto },
    { id: "h6", matchId: "1", name: "James Davis", position: "Midfielder", team: "home", photo: null },
  ];

  const mockAwayPlayers = [
    { id: "a1", matchId: "1", name: "Alex Martinez", position: "Forward", team: "away", photo: playerPhoto },
    { id: "a2", matchId: "1", name: "Carlos Garcia", position: "Midfielder", team: "away", photo: null },
    { id: "a3", matchId: "1", name: "Luis Rodriguez", position: "Defender", team: "away", photo: playerPhoto },
    { id: "a4", matchId: "1", name: "Diego Lopez", position: "Goalkeeper", team: "away", photo: null },
    { id: "a5", matchId: "1", name: "Pablo Hernandez", position: "Forward", team: "away", photo: playerPhoto },
  ];

  return (
    <div className="p-4">
      <Button onClick={() => setOpen(true)} data-testid="button-open-vote-modal">
        Open Vote Modal
      </Button>
      <VoteModal
        open={open}
        onClose={() => setOpen(false)}
        homeTeam="Blue Tigers"
        awayTeam="Red Dragons"
        homePlayers={mockHomePlayers}
        awayPlayers={mockAwayPlayers}
        onSubmitVote={(best, second, third) => {
          console.log("Vote submitted:", { best, second, third });
        }}
      />
    </div>
  );
}
