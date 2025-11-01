import RankingsLeaderboard from "../RankingsLeaderboard";
import playerPhoto from "@assets/generated_images/Football_player_headshot_96b8b310.png";

export default function RankingsLeaderboardExample() {
  const mockRankings = [
    {
      player: {
        id: "1",
        matchId: "match-1",
        name: "John Smith",
        position: "Forward",
        team: "home",
        photo: playerPhoto,
      },
      bestVotes: 15,
      secondBestVotes: 8,
      thirdBestVotes: 3,
      totalPoints: 76,
    },
    {
      player: {
        id: "2",
        matchId: "match-1",
        name: "Mike Johnson",
        position: "Midfielder",
        team: "away",
        photo: null,
      },
      bestVotes: 12,
      secondBestVotes: 10,
      thirdBestVotes: 5,
      totalPoints: 69,
    },
    {
      player: {
        id: "3",
        matchId: "match-1",
        name: "David Lee",
        position: "Defender",
        team: "home",
        photo: playerPhoto,
      },
      bestVotes: 8,
      secondBestVotes: 12,
      thirdBestVotes: 8,
      totalPoints: 60,
    },
    {
      player: {
        id: "4",
        matchId: "match-1",
        name: "Alex Martinez",
        position: "Forward",
        team: "away",
        photo: null,
      },
      bestVotes: 5,
      secondBestVotes: 7,
      thirdBestVotes: 10,
      totalPoints: 41,
    },
    {
      player: {
        id: "5",
        matchId: "match-1",
        name: "Carlos Garcia",
        position: "Midfielder",
        team: "away",
        photo: playerPhoto,
      },
      bestVotes: 3,
      secondBestVotes: 5,
      thirdBestVotes: 8,
      totalPoints: 29,
    },
  ];

  return <RankingsLeaderboard rankings={mockRankings} />;
}
