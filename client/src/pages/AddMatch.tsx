import { useState } from "react";
import { ArrowLeft, Plus, X, Upload } from "lucide-react";
import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export default function AddMatch() {
  const [, setLocation] = useLocation();
  const [step, setStep] = useState(1);
  const [matchData, setMatchData] = useState({
    homeTeam: "",
    awayTeam: "",
    date: "",
    time: "",
    venue: "",
  });

  const [homePlayers, setHomePlayers] = useState<Array<{ name: string; position: string }>>([]);
  const [awayPlayers, setAwayPlayers] = useState<Array<{ name: string; position: string }>>([]);
  const [newHomePlayer, setNewHomePlayer] = useState({ name: "", position: "GK - Keeper" });
  const [newAwayPlayer, setNewAwayPlayer] = useState({ name: "", position: "GK - Keeper" });

  const [sponsors, setSponsors] = useState<Array<{ name: string; logo: string }>>([]);
  const [newSponsor, setNewSponsor] = useState({ name: "", logo: "" });

  const positions = [
    "GK - Keeper",
    "RB - Rechtsback",
    "RCB - Rechtse centrale verdediger",
    "LCB - Linkse centrale verdediger",
    "LB - Linksback",
    "RWB - Rechtse wingback",
    "LWB - Linkse wingback",
    "CDM - Verdedigende middenvelder",
    "CM - Centrale middenvelder",
    "CAM - Aanvallende middenvelder",
    "RM - Rechtshalf",
    "LM - Linkshalf",
    "Regista",
    "Box-to-box middenvelder",
    "RW - Rechtsbuiten",
    "LW - Linksbuiten",
    "SS - Schaduwspits",
    "ST - Spits",
    "Valse 9",
    "Sweeper / Libero",
  ];

  const handleAddHomePlayer = () => {
    if (newHomePlayer.name) {
      setHomePlayers([...homePlayers, newHomePlayer]);
      setNewHomePlayer({ name: "", position: "GK - Keeper" });
    }
  };

  const handleAddAwayPlayer = () => {
    if (newAwayPlayer.name) {
      setAwayPlayers([...awayPlayers, newAwayPlayer]);
      setNewAwayPlayer({ name: "", position: "GK - Keeper" });
    }
  };

  const handleAddSponsor = () => {
    if (newSponsor.name) {
      setSponsors([...sponsors, { ...newSponsor, logo: newSponsor.logo || "https://via.placeholder.com/150" }]);
      setNewSponsor({ name: "", logo: "" });
    }
  };

  const handleSubmit = () => {
    console.log("Match created:", { matchData, homePlayers, awayPlayers, sponsors });
    setLocation("/");
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="border-b">
        <div className="max-w-4xl mx-auto px-4 md:px-6 py-6">
          <Link href="/">
            <Button variant="ghost" className="gap-2 mb-4" data-testid="button-back">
              <ArrowLeft className="h-4 w-4" />
              Back
            </Button>
          </Link>
          <h1 className="text-3xl font-bold mb-2" data-testid="text-page-title">
            Nieuwe Wedstrijd Toevoegen
          </h1>
          <div className="flex gap-2">
            {[1, 2, 3].map((s) => (
              <div
                key={s}
                className={`flex-1 h-2 rounded-full ${
                  s <= step ? "bg-primary" : "bg-muted"
                }`}
                data-testid={`progress-step-${s}`}
              />
            ))}
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 md:px-6 py-8">
        {step === 1 && (
          <Card>
            <CardHeader>
              <CardTitle data-testid="text-step-title">Wedstrijd Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="homeTeam">Thuisploeg</Label>
                <Input
                  id="homeTeam"
                  value={matchData.homeTeam}
                  onChange={(e) => setMatchData({ ...matchData, homeTeam: e.target.value })}
                  placeholder="Naam thuisploeg"
                  data-testid="input-home-team"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="awayTeam">Uitploeg</Label>
                <Input
                  id="awayTeam"
                  value={matchData.awayTeam}
                  onChange={(e) => setMatchData({ ...matchData, awayTeam: e.target.value })}
                  placeholder="Naam uitploeg"
                  data-testid="input-away-team"
                />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="date">Datum</Label>
                  <Input
                    id="date"
                    type="date"
                    value={matchData.date}
                    onChange={(e) => setMatchData({ ...matchData, date: e.target.value })}
                    data-testid="input-date"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="time">Tijd</Label>
                  <Input
                    id="time"
                    type="time"
                    value={matchData.time}
                    onChange={(e) => setMatchData({ ...matchData, time: e.target.value })}
                    data-testid="input-time"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="venue">Locatie</Label>
                <Input
                  id="venue"
                  value={matchData.venue}
                  onChange={(e) => setMatchData({ ...matchData, venue: e.target.value })}
                  placeholder="Naam stadion/locatie"
                  data-testid="input-venue"
                />
              </div>
              <Button
                onClick={() => setStep(2)}
                disabled={!matchData.homeTeam || !matchData.awayTeam || !matchData.date || !matchData.time || !matchData.venue}
                className="w-full"
                data-testid="button-next-step"
              >
                Volgende: Spelers Toevoegen
              </Button>
            </CardContent>
          </Card>
        )}

        {step === 2 && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle data-testid="text-home-team-players">
                    {matchData.homeTeam} Players
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="homePlayerName">Spelersnaam</Label>
                    <Input
                      id="homePlayerName"
                      value={newHomePlayer.name}
                      onChange={(e) => setNewHomePlayer({ ...newHomePlayer, name: e.target.value })}
                      placeholder="Naam speler"
                      data-testid="input-home-player-name"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="homePlayerPosition">Positie</Label>
                    <Select
                      value={newHomePlayer.position}
                      onValueChange={(value) => setNewHomePlayer({ ...newHomePlayer, position: value })}
                    >
                      <SelectTrigger id="homePlayerPosition" data-testid="select-home-player-position">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {positions.map((pos) => (
                          <SelectItem key={pos} value={pos}>
                            {pos}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <Button onClick={handleAddHomePlayer} className="w-full gap-2" data-testid="button-add-home-player">
                    <Plus className="h-4 w-4" />
                    Speler Toevoegen
                  </Button>
                  <div className="space-y-2 mt-4">
                    {homePlayers.map((player, index) => (
                      <div
                        key={index}
                        className="flex items-center justify-between p-2 border rounded-md"
                        data-testid={`player-home-${index}`}
                      >
                        <div>
                          <div className="font-medium">{player.name}</div>
                          <div className="text-sm text-muted-foreground">{player.position}</div>
                        </div>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => setHomePlayers(homePlayers.filter((_, i) => i !== index))}
                          data-testid={`button-remove-home-player-${index}`}
                        >
                          <X className="h-4 w-4" />
                        </Button>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle data-testid="text-away-team-players">
                    {matchData.awayTeam} Players
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="awayPlayerName">Spelersnaam</Label>
                    <Input
                      id="awayPlayerName"
                      value={newAwayPlayer.name}
                      onChange={(e) => setNewAwayPlayer({ ...newAwayPlayer, name: e.target.value })}
                      placeholder="Naam speler"
                      data-testid="input-away-player-name"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="awayPlayerPosition">Positie</Label>
                    <Select
                      value={newAwayPlayer.position}
                      onValueChange={(value) => setNewAwayPlayer({ ...newAwayPlayer, position: value })}
                    >
                      <SelectTrigger id="awayPlayerPosition" data-testid="select-away-player-position">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {positions.map((pos) => (
                          <SelectItem key={pos} value={pos}>
                            {pos}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <Button onClick={handleAddAwayPlayer} className="w-full gap-2" data-testid="button-add-away-player">
                    <Plus className="h-4 w-4" />
                    Speler Toevoegen
                  </Button>
                  <div className="space-y-2 mt-4">
                    {awayPlayers.map((player, index) => (
                      <div
                        key={index}
                        className="flex items-center justify-between p-2 border rounded-md"
                        data-testid={`player-away-${index}`}
                      >
                        <div>
                          <div className="font-medium">{player.name}</div>
                          <div className="text-sm text-muted-foreground">{player.position}</div>
                        </div>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => setAwayPlayers(awayPlayers.filter((_, i) => i !== index))}
                          data-testid={`button-remove-away-player-${index}`}
                        >
                          <X className="h-4 w-4" />
                        </Button>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>

            <div className="flex gap-2">
              <Button variant="outline" onClick={() => setStep(1)} data-testid="button-back-step">
                Terug
              </Button>
              <Button
                onClick={() => setStep(3)}
                disabled={homePlayers.length === 0 || awayPlayers.length === 0}
                className="flex-1"
                data-testid="button-next-sponsors"
              >
                Volgende: Sponsoren Toevoegen
              </Button>
            </div>
          </div>
        )}

        {step === 3 && (
          <Card>
            <CardHeader>
              <CardTitle data-testid="text-sponsors-title">Wedstrijd Sponsoren</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="sponsorName">Sponsor Naam</Label>
                <Input
                  id="sponsorName"
                  value={newSponsor.name}
                  onChange={(e) => setNewSponsor({ ...newSponsor, name: e.target.value })}
                  placeholder="Naam sponsor"
                  data-testid="input-sponsor-name"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="sponsorLogo">Logo URL (optioneel)</Label>
                <Input
                  id="sponsorLogo"
                  value={newSponsor.logo}
                  onChange={(e) => setNewSponsor({ ...newSponsor, logo: e.target.value })}
                  placeholder="https://example.com/logo.png"
                  data-testid="input-sponsor-logo"
                />
              </div>
              <Button onClick={handleAddSponsor} className="w-full gap-2" data-testid="button-add-sponsor">
                <Plus className="h-4 w-4" />
                Sponsor Toevoegen
              </Button>

              {sponsors.length > 0 && (
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-4">
                  {sponsors.map((sponsor, index) => (
                    <div key={index} className="relative" data-testid={`sponsor-${index}`}>
                      <div className="border rounded-lg p-4 text-center">
                        <img src={sponsor.logo} alt={sponsor.name} className="h-12 mx-auto mb-2 object-contain" />
                        <div className="text-sm font-medium">{sponsor.name}</div>
                      </div>
                      <Button
                        variant="destructive"
                        size="icon"
                        className="absolute -top-2 -right-2 h-6 w-6"
                        onClick={() => setSponsors(sponsors.filter((_, i) => i !== index))}
                        data-testid={`button-remove-sponsor-${index}`}
                      >
                        <X className="h-3 w-3" />
                      </Button>
                    </div>
                  ))}
                </div>
              )}

              <div className="flex gap-2 pt-4">
                <Button variant="outline" onClick={() => setStep(2)} data-testid="button-back-to-players">
                  Terug
                </Button>
                <Button onClick={handleSubmit} className="flex-1" data-testid="button-create-match">
                  Wedstrijd Aanmaken
                </Button>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
