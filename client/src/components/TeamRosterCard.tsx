import { Users } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useLanguage } from "@/contexts/LanguageContext";
import type { Player } from "@shared/schema";

interface TeamRosterCardProps {
  teamName: string;
  teamLogo?: string | null;
  players: Player[];
  testIdPrefix: "home" | "away";
}

export function TeamRosterCard({ teamName, teamLogo, players, testIdPrefix }: TeamRosterCardProps) {
  const { t } = useLanguage();

  return (
    <Card className="p-6">
      <div className="flex items-center gap-3 mb-4">
        {teamLogo && <img src={teamLogo} alt={teamName} className="h-12 w-12 rounded-md object-cover" />}
        <div>
          <h3 className="text-xl font-bold" data-testid={`text-${testIdPrefix}-team-roster`}>
            {teamName}
          </h3>
          <div className="flex items-center gap-1 text-sm text-muted-foreground">
            <Users className="h-4 w-4" />
            <span>{players.length} {t("match.players")}</span>
          </div>
        </div>
      </div>
      <div className="space-y-2">
        {players.map((player, index) => (
          <div
            key={player.id}
            className="flex items-center gap-3 p-3 rounded-md border"
            data-testid={`player-${testIdPrefix}-${index}`}
          >
            <div className="flex-shrink-0 flex items-center justify-center w-6 h-6 rounded-full bg-muted text-muted-foreground text-xs font-medium">
              {index + 1}
            </div>
            <div className="flex-1">
              <div className="font-medium flex items-center gap-2 flex-wrap">
                {player.jerseyNumber && (
                  <span className="inline-flex items-center justify-center min-w-[24px] h-6 px-1.5 bg-primary/10 text-primary rounded text-xs font-bold">
                    {player.jerseyNumber}
                  </span>
                )}
                <span>{player.name}</span>
                {player.isStarting === 1 ? (
                  <Badge variant="default" className="text-xs">
                    {t("match.starting")}
                  </Badge>
                ) : (
                  <Badge variant="secondary" className="text-xs">
                    {t("match.substitute")}
                  </Badge>
                )}
              </div>
              <div className="text-sm text-muted-foreground">
                {player.position === "Positie niet ingevuld" ? t("player.positionNotSet") : player.position}
              </div>
            </div>
          </div>
        ))}
      </div>
    </Card>
  );
}
