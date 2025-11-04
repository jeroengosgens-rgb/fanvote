import { useQuery } from "@tanstack/react-query";
import { Target, MapPin } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import type { Match, Player, TimelineEvent } from "@shared/schema";
import appLogo from "@assets/tokensports_1762012745591.jpg";

interface ShareImageTemplateProps {
  match: Match;
  rankings?: Array<{ player: Player; totalPoints: number }>;
}

export function ShareImageTemplate({ match, rankings }: ShareImageTemplateProps) {
  const { t } = useLanguage();

  // Fetch timeline events for goal scorers
  const { data: events = [] } = useQuery<TimelineEvent[]>({
    queryKey: ["/api/matches", match.id, "timeline"],
  });

  const goals = events.filter(e => e.type === "goal" && e.playerName);
  const homeGoals = goals.filter(g => g.team === "home");
  const awayGoals = goals.filter(g => g.team === "away");

  return (
    <div 
      className="relative w-[1080px] h-[1080px] p-16 flex flex-col"
      style={{ 
        fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif',
        background: 'linear-gradient(to bottom right, #00A8E8, #0087BA, #006B95)',
        width: '1080px',
        height: '1080px'
      }}
    >
      {/* BestPlayers Logo - Top Left */}
      <div className="absolute top-12 left-12">
        <div className="flex items-center gap-4">
          <img src={appLogo} alt="BestPlayer" className="h-16 w-16 rounded-full object-cover" />
          <div>
            <h1 className="text-3xl font-bold text-white">BESTPLAYER</h1>
            <p className="text-base text-white/90 font-medium">Vote for the Best</p>
          </div>
        </div>
      </div>

      {/* Match Status Badge - Top Right */}
      <div className="absolute top-12 right-12">
        <div className="bg-destructive text-white px-6 py-3 rounded-full font-bold text-2xl">
          {t(`status.${match.status}`).toUpperCase()}
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col items-center justify-center gap-12 mt-24">
        {/* Teams and Score */}
        <div className="flex items-center gap-16">
          {/* Home Team */}
          <div className="flex flex-col items-center gap-4">
            {match.homeTeamLogo && (
              <img 
                src={match.homeTeamLogo} 
                alt={match.homeTeam}
                className="w-48 h-48 object-contain rounded-2xl bg-white/10 p-4"
              />
            )}
            <h2 className="text-4xl font-bold text-white text-center max-w-[300px]">
              {match.homeTeam}
            </h2>
          </div>

          {/* Score */}
          <div className="flex flex-col items-center gap-2">
            <div className="flex items-center gap-8">
              <div className="text-8xl font-bold text-white">{match.homeScore ?? 0}</div>
              <div className="text-6xl font-bold text-white/60">-</div>
              <div className="text-8xl font-bold text-white">{match.awayScore ?? 0}</div>
            </div>
            {match.status === "live" && (
              <div className="text-2xl text-white/80 font-medium">LIVE</div>
            )}
          </div>

          {/* Away Team */}
          <div className="flex flex-col items-center gap-4">
            {match.awayTeamLogo && (
              <img 
                src={match.awayTeamLogo} 
                alt={match.awayTeam}
                className="w-48 h-48 object-contain rounded-2xl bg-white/10 p-4"
              />
            )}
            <h2 className="text-4xl font-bold text-white text-center max-w-[300px]">
              {match.awayTeam}
            </h2>
          </div>
        </div>

        {/* Goal Scorers */}
        {goals.length > 0 && (
          <div className="w-full max-w-4xl bg-white/10 backdrop-blur rounded-3xl p-8">
            <h3 className="text-2xl font-bold text-white mb-6 flex items-center gap-3">
              <div className="bg-white rounded-full p-2">
                <Target className="h-6 w-6 text-primary" />
              </div>
              Doelpunten
            </h3>
            <div className="grid grid-cols-2 gap-8">
              {/* Home Goals */}
              <div className="space-y-3">
                <h4 className="text-xl font-semibold text-white/90">{match.homeTeam}</h4>
                {homeGoals.length > 0 ? (
                  homeGoals.map((goal, idx) => (
                    <div key={idx} className="flex items-center gap-3 text-white">
                      <div className="bg-white/20 rounded-full px-4 py-2 font-bold text-lg">
                        {goal.minute}'
                      </div>
                      <div className="text-xl">{goal.playerName}</div>
                    </div>
                  ))
                ) : (
                  <div className="text-white/60 text-lg">Geen doelpunten</div>
                )}
              </div>
              
              {/* Away Goals */}
              <div className="space-y-3">
                <h4 className="text-xl font-semibold text-white/90">{match.awayTeam}</h4>
                {awayGoals.length > 0 ? (
                  awayGoals.map((goal, idx) => (
                    <div key={idx} className="flex items-center gap-3 text-white">
                      <div className="bg-white/20 rounded-full px-4 py-2 font-bold text-lg">
                        {goal.minute}'
                      </div>
                      <div className="text-xl">{goal.playerName}</div>
                    </div>
                  ))
                ) : (
                  <div className="text-white/60 text-lg">Geen doelpunten</div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Top 3 Players */}
        {rankings && rankings.length > 0 && rankings.some(r => r.totalPoints > 0) && (
          <div className="w-full max-w-4xl bg-white/10 backdrop-blur rounded-3xl p-8">
            <h3 className="text-2xl font-bold text-white mb-6 flex items-center gap-3">
              <div className="bg-amber-500 rounded-full p-2">
                <Target className="h-6 w-6 text-white" />
              </div>
              {match.gender === "female" ? "Woman of the Match" : "Man of the Match"}
            </h3>
            <div className="space-y-4">
              {rankings.slice(0, 3).map((item, idx) => (
                <div key={item.player.id} className="flex items-center justify-between bg-white/10 rounded-2xl p-6">
                  <div className="flex items-center gap-6">
                    <div className="text-5xl font-bold text-white/40">#{idx + 1}</div>
                    <div>
                      <div className="text-2xl font-bold text-white">{item.player.name}</div>
                      <div className="text-lg text-white/80">{item.player.position}</div>
                    </div>
                  </div>
                  <div className="text-4xl font-bold text-white">{item.totalPoints} pts</div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Bottom Info */}
      <div className="flex items-center justify-between text-white/90 text-xl">
        <div>{new Date(match.matchDateTime || match.date).toLocaleDateString('nl-NL', { 
          day: 'numeric', 
          month: 'long', 
          year: 'numeric' 
        })}</div>
        <div className="flex items-center gap-2">
          <MapPin className="h-5 w-5" />
          {match.venue}
        </div>
      </div>
    </div>
  );
}
