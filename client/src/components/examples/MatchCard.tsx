import MatchCard from "../MatchCard";
import blueTeam from "@assets/generated_images/Blue_team_logo_ede428b7.png";
import redTeam from "@assets/generated_images/Red_team_logo_2bcf0e63.png";

export default function MatchCardExample() {
  const mockMatch = {
    id: "1",
    homeTeam: "Blue Tigers",
    awayTeam: "Red Dragons",
    homeTeamLogo: blueTeam,
    awayTeamLogo: redTeam,
    date: "December 15, 2024 - 19:00",
    venue: "National Stadium",
    status: "upcoming",
  };

  const mockTopPlayers = [
    {
      player: {
        id: "p1",
        matchId: "1",
        name: "John Smith",
        position: "Forward",
        team: "home",
        photo: null,
      },
      points: 45,
    },
    {
      player: {
        id: "p2",
        matchId: "1",
        name: "Mike Johnson",
        position: "Midfielder",
        team: "away",
        photo: null,
      },
      points: 38,
    },
    {
      player: {
        id: "p3",
        matchId: "1",
        name: "David Lee",
        position: "Defender",
        team: "home",
        photo: null,
      },
      points: 29,
    },
  ];

  return (
    <div className="max-w-sm">
      <MatchCard
        match={mockMatch}
        playerCount={22}
        topPlayers={mockTopPlayers}
        onVoteClick={() => console.log("Vote clicked")}
      />
    </div>
  );
}
