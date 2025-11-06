import { useState, useRef } from "react";
import { ArrowLeft, Plus, X, Upload, MapPin } from "lucide-react";
import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useLanguage } from "@/contexts/LanguageContext";
import { useAuth } from "@/hooks/useAuth";

export default function AddMatch() {
  const [, setLocation] = useLocation();
  const { t } = useLanguage();
  const { isAuthenticated, isLoading: authLoading } = useAuth();
  const [step, setStep] = useState(1);
  const [matchData, setMatchData] = useState({
    homeTeam: "",
    homeAgeCategory: "U17",
    homeTeamNumber: "1",
    homeTeamLogo: "",
    awayTeam: "",
    awayAgeCategory: "U17",
    awayTeamNumber: "1",
    awayTeamLogo: "",
    date: "",
    time: "",
    venue: "",
    venueUrl: "",
    gender: "male" as "male" | "female",
    matchFormat: "11v11" as "11v11" | "9v9" | "7v7" | "5v5",
    firstHalfDuration: 45,
    secondHalfDuration: 45,
  });

  const homeLogoInputRef = useRef<HTMLInputElement>(null);
  const awayLogoInputRef = useRef<HTMLInputElement>(null);
  const sponsorLogoInputRef = useRef<HTMLInputElement>(null);

  const [homePlayers, setHomePlayers] = useState<Array<{ name: string; position: string; jerseyNumber: string; isStarting: number }>>([]);
  const [awayPlayers, setAwayPlayers] = useState<Array<{ name: string; position: string; jerseyNumber: string; isStarting: number }>>([]);
  const [newHomePlayer, setNewHomePlayer] = useState({ name: "", position: "GK - Keeper", jerseyNumber: "", isStarting: 1 });
  const [newAwayPlayer, setNewAwayPlayer] = useState({ name: "", position: "GK - Keeper", jerseyNumber: "", isStarting: 1 });

  const [sponsors, setSponsors] = useState<Array<{ name: string; logo: string }>>([]);
  const [newSponsor, setNewSponsor] = useState({ name: "", logo: "" });

  const ageCategories = [
    "U6", "U7", "U8", "U9", "U10", "U11", "U12", "U13", "U14", "U15",
    "U16", "U17", "U18", "U19", "U20", "U21", "U23",
    "Senioren", "Veteranen"
  ];

  const teamNumbers = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "10"];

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
      setNewHomePlayer({ name: "", position: "GK - Keeper", jerseyNumber: "", isStarting: 1 });
    }
  };

  const handleAddAwayPlayer = () => {
    if (newAwayPlayer.name) {
      setAwayPlayers([...awayPlayers, newAwayPlayer]);
      setNewAwayPlayer({ name: "", position: "GK - Keeper", jerseyNumber: "", isStarting: 1 });
    }
  };

  const handleAddSponsor = () => {
    if (newSponsor.name && newSponsor.logo) {
      setSponsors([...sponsors, newSponsor]);
      setNewSponsor({ name: "", logo: "" });
    }
  };

  const handleLogoUpload = (file: File, team: 'home' | 'away') => {
    if (file && file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64String = reader.result as string;
        setMatchData(prev => ({
          ...prev,
          ...(team === 'home' ? { homeTeamLogo: base64String } : { awayTeamLogo: base64String })
        }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSponsorLogoUpload = (file: File) => {
    if (file && file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64String = reader.result as string;
        setNewSponsor(prev => ({ ...prev, logo: base64String }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async () => {
    const homeFullName = `${matchData.homeTeam} ${matchData.homeAgeCategory}-${matchData.homeTeamNumber}`;
    const awayFullName = `${matchData.awayTeam} ${matchData.awayAgeCategory}-${matchData.awayTeamNumber}`;
    
    const players = [
      ...homePlayers.map(p => ({ 
        ...p, 
        position: p.position || t("player.positionNotSet"),
        jerseyNumber: p.jerseyNumber ? parseInt(p.jerseyNumber) : null,
        team: "home", 
        photo: null 
      })),
      ...awayPlayers.map(p => ({ 
        ...p, 
        position: p.position || t("player.positionNotSet"),
        jerseyNumber: p.jerseyNumber ? parseInt(p.jerseyNumber) : null,
        team: "away", 
        photo: null 
      }))
    ];

    // Construct matchDateTime from date and time
    let matchDateTime = null;
    if (matchData.date && matchData.time) {
      matchDateTime = new Date(`${matchData.date}T${matchData.time}`).toISOString();
    }

    const matchPayload = {
      homeTeam: homeFullName,
      awayTeam: awayFullName,
      homeTeamLogo: matchData.homeTeamLogo || null,
      awayTeamLogo: matchData.awayTeamLogo || null,
      date: `${matchData.date} ${matchData.time}`,
      matchDateTime: matchDateTime,
      venue: matchData.venue,
      status: "upcoming",
      gender: matchData.gender,
      matchFormat: matchData.matchFormat,
      firstHalfDuration: matchData.firstHalfDuration,
      secondHalfDuration: matchData.secondHalfDuration,
      players,
      sponsors: sponsors.map(s => ({ ...s, link: null }))
    };

    try {
      const response = await fetch("/api/matches", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(matchPayload)
      });

      if (response.ok) {
        setLocation("/");
      } else {
        const errorData = await response.json();
        console.error("Failed to create match:", errorData);
        alert("Fout bij aanmaken wedstrijd. Controleer of alle velden correct zijn ingevuld.");
      }
    } catch (error) {
      console.error("Error creating match:", error);
      alert("Er is een fout opgetreden. Probeer het opnieuw.");
    }
  };

  if (authLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Card className="w-full max-w-md">
          <CardContent className="p-6">
            <p className="text-center text-muted-foreground">Laden...</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Card className="w-full max-w-md">
          <CardHeader>
            <CardTitle className="text-center">Inloggen vereist</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-center text-muted-foreground">
              Je moet ingelogd zijn om een wedstrijd aan te maken.
            </p>
            <div className="flex flex-col gap-2">
              <Button asChild className="w-full" data-testid="button-login">
                <Link href="/login">Inloggen</Link>
              </Button>
              <Button asChild variant="outline" className="w-full" data-testid="button-back-home">
                <Link href="/">Terug naar Home</Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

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
            <CardContent className="space-y-6">
              <div className="space-y-4">
                <h3 className="font-semibold">Thuisploeg</h3>
                <div className="space-y-2">
                  <Label htmlFor="homeTeam">Team Naam</Label>
                  <Input
                    id="homeTeam"
                    value={matchData.homeTeam}
                    onChange={(e) => setMatchData({ ...matchData, homeTeam: e.target.value })}
                    placeholder="Bijv. Ajax, Feyenoord"
                    data-testid="input-home-team"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="homeAgeCategory">Leeftijdscategorie</Label>
                    <Select
                      value={matchData.homeAgeCategory}
                      onValueChange={(value) => setMatchData({ ...matchData, homeAgeCategory: value })}
                    >
                      <SelectTrigger id="homeAgeCategory" data-testid="select-home-age">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {ageCategories.map((age) => (
                          <SelectItem key={age} value={age}>
                            {age}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="homeTeamNumber">Team Nummer</Label>
                    <Select
                      value={matchData.homeTeamNumber}
                      onValueChange={(value) => setMatchData({ ...matchData, homeTeamNumber: value })}
                    >
                      <SelectTrigger id="homeTeamNumber" data-testid="select-home-number">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {teamNumbers.map((num) => (
                          <SelectItem key={num} value={num}>
                            {num}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="homeTeamLogo">Team Logo</Label>
                  <div className="flex items-center gap-4">
                    <input
                      ref={homeLogoInputRef}
                      type="file"
                      accept="image/*"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) handleLogoUpload(file, 'home');
                      }}
                      className="hidden"
                      data-testid="input-home-logo-file"
                    />
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => homeLogoInputRef.current?.click()}
                      className="gap-2"
                      data-testid="button-upload-home-logo"
                    >
                      <Upload className="h-4 w-4" />
                      Upload Logo
                    </Button>
                    {matchData.homeTeamLogo && (
                      <div className="relative h-16 w-16 rounded-md border overflow-hidden">
                        <img
                          src={matchData.homeTeamLogo}
                          alt="Home team logo"
                          className="h-full w-full object-contain"
                          data-testid="img-home-logo-preview"
                        />
                        <Button
                          type="button"
                          variant="destructive"
                          size="icon"
                          className="absolute -top-2 -right-2 h-6 w-6"
                          onClick={() => setMatchData({ ...matchData, homeTeamLogo: "" })}
                          data-testid="button-remove-home-logo"
                        >
                          <X className="h-3 w-3" />
                        </Button>
                      </div>
                    )}
                  </div>
                </div>
                <div className="text-sm text-muted-foreground">
                  Voorbeeld: {matchData.homeTeam || "Teamnaam"} {matchData.homeAgeCategory}-{matchData.homeTeamNumber}
                </div>
              </div>

              <div className="space-y-4">
                <h3 className="font-semibold">Uitploeg</h3>
                <div className="space-y-2">
                  <Label htmlFor="awayTeam">Team Naam</Label>
                  <Input
                    id="awayTeam"
                    value={matchData.awayTeam}
                    onChange={(e) => setMatchData({ ...matchData, awayTeam: e.target.value })}
                    placeholder="Bijv. PSV, AZ"
                    data-testid="input-away-team"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="awayAgeCategory">Leeftijdscategorie</Label>
                    <Select
                      value={matchData.awayAgeCategory}
                      onValueChange={(value) => setMatchData({ ...matchData, awayAgeCategory: value })}
                    >
                      <SelectTrigger id="awayAgeCategory" data-testid="select-away-age">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {ageCategories.map((age) => (
                          <SelectItem key={age} value={age}>
                            {age}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="awayTeamNumber">Team Nummer</Label>
                    <Select
                      value={matchData.awayTeamNumber}
                      onValueChange={(value) => setMatchData({ ...matchData, awayTeamNumber: value })}
                    >
                      <SelectTrigger id="awayTeamNumber" data-testid="select-away-number">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {teamNumbers.map((num) => (
                          <SelectItem key={num} value={num}>
                            {num}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="awayTeamLogo">Team Logo</Label>
                  <div className="flex items-center gap-4">
                    <input
                      ref={awayLogoInputRef}
                      type="file"
                      accept="image/*"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) handleLogoUpload(file, 'away');
                      }}
                      className="hidden"
                      data-testid="input-away-logo-file"
                    />
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => awayLogoInputRef.current?.click()}
                      className="gap-2"
                      data-testid="button-upload-away-logo"
                    >
                      <Upload className="h-4 w-4" />
                      Upload Logo
                    </Button>
                    {matchData.awayTeamLogo && (
                      <div className="relative h-16 w-16 rounded-md border overflow-hidden">
                        <img
                          src={matchData.awayTeamLogo}
                          alt="Away team logo"
                          className="h-full w-full object-contain"
                          data-testid="img-away-logo-preview"
                        />
                        <Button
                          type="button"
                          variant="destructive"
                          size="icon"
                          className="absolute -top-2 -right-2 h-6 w-6"
                          onClick={() => setMatchData({ ...matchData, awayTeamLogo: "" })}
                          data-testid="button-remove-away-logo"
                        >
                          <X className="h-3 w-3" />
                        </Button>
                      </div>
                    )}
                  </div>
                </div>
                <div className="text-sm text-muted-foreground">
                  Voorbeeld: {matchData.awayTeam || "Teamnaam"} {matchData.awayAgeCategory}-{matchData.awayTeamNumber}
                </div>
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
                  placeholder="Bijv. Sportpark De Toekomst, Amsterdam"
                  data-testid="input-venue"
                />
                <p className="text-xs text-muted-foreground">
                  Voer de locatienaam of adres in
                </p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="gender">Geslacht</Label>
                  <Select
                    value={matchData.gender}
                    onValueChange={(value: "male" | "female") => setMatchData({ ...matchData, gender: value })}
                  >
                    <SelectTrigger id="gender" data-testid="select-gender">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="male">Male</SelectItem>
                      <SelectItem value="female">Female</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="matchFormat">Wedstrijd Formaat</Label>
                  <Select
                    value={matchData.matchFormat}
                    onValueChange={(value: "11v11" | "9v9" | "7v7" | "5v5") => setMatchData({ ...matchData, matchFormat: value })}
                  >
                    <SelectTrigger id="matchFormat" data-testid="select-match-format">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="11v11">11 tegen 11</SelectItem>
                      <SelectItem value="9v9">9 tegen 9</SelectItem>
                      <SelectItem value="7v7">7 tegen 7</SelectItem>
                      <SelectItem value="5v5">5 tegen 5</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="firstHalfDuration">Lengte 1e Helft (minuten)</Label>
                  <Input
                    id="firstHalfDuration"
                    type="number"
                    min="1"
                    max="60"
                    value={matchData.firstHalfDuration}
                    onChange={(e) => setMatchData({ ...matchData, firstHalfDuration: parseInt(e.target.value) || 45 })}
                    data-testid="input-first-half-duration"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="secondHalfDuration">Lengte 2e Helft (minuten)</Label>
                  <Input
                    id="secondHalfDuration"
                    type="number"
                    min="1"
                    max="60"
                    value={matchData.secondHalfDuration}
                    onChange={(e) => setMatchData({ ...matchData, secondHalfDuration: parseInt(e.target.value) || 45 })}
                    data-testid="input-second-half-duration"
                  />
                </div>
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
                    {matchData.homeTeam ? `${matchData.homeTeam} ${matchData.homeAgeCategory}-${matchData.homeTeamNumber}` : "Thuisploeg"} Spelers
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <Tabs defaultValue="single" className="w-full">
                    <TabsList className="grid w-full grid-cols-2">
                      <TabsTrigger value="single">Eén voor één</TabsTrigger>
                      <TabsTrigger value="bulk">Bulk toevoegen</TabsTrigger>
                    </TabsList>
                    
                    <TabsContent value="single" className="space-y-4">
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
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label htmlFor="homePlayerJerseyNumber">Rugnummer (optioneel)</Label>
                          <Input
                            id="homePlayerJerseyNumber"
                            type="number"
                            min="1"
                            max="99"
                            value={newHomePlayer.jerseyNumber}
                            onChange={(e) => setNewHomePlayer({ ...newHomePlayer, jerseyNumber: e.target.value })}
                            placeholder="Bijv. 10"
                            data-testid="input-home-player-jersey"
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="homePlayerPosition">Positie (optioneel)</Label>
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
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="homePlayerStatus">Status</Label>
                        <Select
                          value={newHomePlayer.isStarting.toString()}
                          onValueChange={(value) => setNewHomePlayer({ ...newHomePlayer, isStarting: parseInt(value) })}
                        >
                          <SelectTrigger id="homePlayerStatus" data-testid="select-home-player-status">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="1">Basisspeler</SelectItem>
                            <SelectItem value="0">Wissel</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <Button onClick={handleAddHomePlayer} className="w-full gap-2" data-testid="button-add-home-player">
                        <Plus className="h-4 w-4" />
                        Speler Toevoegen
                      </Button>
                    </TabsContent>
                    
                    <TabsContent value="bulk" className="space-y-4">
                      <div className="space-y-2">
                        <Label htmlFor="homeBulkPlayers">Spelers (één naam per regel)</Label>
                        <Textarea
                          id="homeBulkPlayers"
                          placeholder="John Doe&#10;Jane Smith&#10;Mike Johnson"
                          className="min-h-[150px]"
                          data-testid="textarea-home-bulk-players"
                        />
                        <p className="text-xs text-muted-foreground">
                          Plak alle spelersnamen (één per regel). Posities kun je later invullen.
                        </p>
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="homeBulkStatus">Status voor alle spelers</Label>
                        <Select defaultValue="1">
                          <SelectTrigger id="homeBulkStatus" data-testid="select-home-bulk-status">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="1">Basisspelers</SelectItem>
                            <SelectItem value="0">Wissels</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <Button 
                        onClick={() => {
                          const textarea = document.getElementById('homeBulkPlayers') as HTMLTextAreaElement;
                          const statusSelect = document.getElementById('homeBulkStatus') as HTMLSelectElement;
                          if (textarea && textarea.value) {
                            const names = textarea.value.split('\n').filter(n => n.trim());
                            const isStarting = parseInt(statusSelect.value || '1');
                            const newPlayers = names.map(name => ({ name: name.trim(), position: '', jerseyNumber: '', isStarting }));
                            setHomePlayers(prev => [...prev, ...newPlayers]);
                            textarea.value = '';
                          }
                        }}
                        className="w-full gap-2" 
                        data-testid="button-add-home-bulk"
                      >
                        <Plus className="h-4 w-4" />
                        {homePlayers.length > 0 ? 'Meer Spelers Toevoegen' : 'Spelers Toevoegen'}
                      </Button>
                    </TabsContent>
                  </Tabs>
                  
                  <div className="space-y-2 mt-4">
                    {homePlayers.map((player, index) => (
                      <div
                        key={index}
                        className="flex items-center gap-2 p-2 border rounded-md"
                        data-testid={`player-home-${index}`}
                      >
                        <div className="flex-shrink-0 flex items-center justify-center w-6 h-6 rounded-full bg-muted text-muted-foreground text-xs font-medium">
                          {index + 1}
                        </div>
                        <div className="flex-1 min-w-0 space-y-2">
                          <div className="flex items-center gap-2">
                            <div className="font-medium flex-1">{player.name}</div>
                            <Badge variant={player.isStarting === 1 ? "default" : "secondary"} className="text-xs">
                              {player.isStarting === 1 ? "Basis" : "Wissel"}
                            </Badge>
                          </div>
                          <div className="grid grid-cols-3 gap-2">
                            <Input
                              type="number"
                              min="1"
                              max="99"
                              placeholder="Rugnr."
                              value={player.jerseyNumber || ""}
                              onChange={(e) => {
                                const updated = [...homePlayers];
                                updated[index] = { ...updated[index], jerseyNumber: e.target.value };
                                setHomePlayers(updated);
                              }}
                              className="h-8 text-xs"
                              data-testid={`input-jersey-home-${index}`}
                            />
                            <Select
                              value={player.position || ""}
                              onValueChange={(value) => {
                                const updated = [...homePlayers];
                                updated[index] = { ...updated[index], position: value };
                                setHomePlayers(updated);
                              }}
                            >
                              <SelectTrigger className="h-8 text-xs" data-testid={`select-position-home-${index}`}>
                                <SelectValue placeholder="Positie..." />
                              </SelectTrigger>
                              <SelectContent>
                                {positions.map((pos) => (
                                  <SelectItem key={pos} value={pos}>
                                    {pos}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                            <Select
                              value={player.isStarting.toString()}
                              onValueChange={(value) => {
                                const updated = [...homePlayers];
                                updated[index] = { ...updated[index], isStarting: parseInt(value) };
                                setHomePlayers(updated);
                              }}
                            >
                              <SelectTrigger className="h-8 text-xs" data-testid={`select-status-home-${index}`}>
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="1">Basis</SelectItem>
                                <SelectItem value="0">Wissel</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>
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
                    {matchData.awayTeam ? `${matchData.awayTeam} ${matchData.awayAgeCategory}-${matchData.awayTeamNumber}` : "Uitploeg"} Spelers
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <Tabs defaultValue="single" className="w-full">
                    <TabsList className="grid w-full grid-cols-2">
                      <TabsTrigger value="single">Eén voor één</TabsTrigger>
                      <TabsTrigger value="bulk">Bulk toevoegen</TabsTrigger>
                    </TabsList>
                    
                    <TabsContent value="single" className="space-y-4">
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
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label htmlFor="awayPlayerJerseyNumber">Rugnummer (optioneel)</Label>
                          <Input
                            id="awayPlayerJerseyNumber"
                            type="number"
                            min="1"
                            max="99"
                            value={newAwayPlayer.jerseyNumber}
                            onChange={(e) => setNewAwayPlayer({ ...newAwayPlayer, jerseyNumber: e.target.value })}
                            placeholder="Bijv. 10"
                            data-testid="input-away-player-jersey"
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="awayPlayerPosition">Positie (optioneel)</Label>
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
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="awayPlayerStatus">Status</Label>
                        <Select
                          value={newAwayPlayer.isStarting.toString()}
                          onValueChange={(value) => setNewAwayPlayer({ ...newAwayPlayer, isStarting: parseInt(value) })}
                        >
                          <SelectTrigger id="awayPlayerStatus" data-testid="select-away-player-status">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="1">Basisspeler</SelectItem>
                            <SelectItem value="0">Wissel</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <Button onClick={handleAddAwayPlayer} className="w-full gap-2" data-testid="button-add-away-player">
                        <Plus className="h-4 w-4" />
                        Speler Toevoegen
                      </Button>
                    </TabsContent>
                    
                    <TabsContent value="bulk" className="space-y-4">
                      <div className="space-y-2">
                        <Label htmlFor="awayBulkPlayers">Spelers (één naam per regel)</Label>
                        <Textarea
                          id="awayBulkPlayers"
                          placeholder="Alex Martinez&#10;Carlos Garcia&#10;Luis Rodriguez"
                          className="min-h-[150px]"
                          data-testid="textarea-away-bulk-players"
                        />
                        <p className="text-xs text-muted-foreground">
                          Plak alle spelersnamen (één per regel). Posities kun je later invullen.
                        </p>
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="awayBulkStatus">Status voor alle spelers</Label>
                        <Select defaultValue="1">
                          <SelectTrigger id="awayBulkStatus" data-testid="select-away-bulk-status">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="1">Basisspelers</SelectItem>
                            <SelectItem value="0">Wissels</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <Button 
                        onClick={() => {
                          const textarea = document.getElementById('awayBulkPlayers') as HTMLTextAreaElement;
                          const statusSelect = document.getElementById('awayBulkStatus') as HTMLSelectElement;
                          if (textarea && textarea.value) {
                            const names = textarea.value.split('\n').filter(n => n.trim());
                            const isStarting = parseInt(statusSelect.value || '1');
                            const newPlayers = names.map(name => ({ name: name.trim(), position: '', jerseyNumber: '', isStarting }));
                            setAwayPlayers(prev => [...prev, ...newPlayers]);
                            textarea.value = '';
                          }
                        }}
                        className="w-full gap-2" 
                        data-testid="button-add-away-bulk"
                      >
                        <Plus className="h-4 w-4" />
                        {awayPlayers.length > 0 ? 'Meer Spelers Toevoegen' : 'Spelers Toevoegen'}
                      </Button>
                    </TabsContent>
                  </Tabs>
                  
                  <div className="space-y-2 mt-4">
                    {awayPlayers.map((player, index) => (
                      <div
                        key={index}
                        className="flex items-center gap-2 p-2 border rounded-md"
                        data-testid={`player-away-${index}`}
                      >
                        <div className="flex-shrink-0 flex items-center justify-center w-6 h-6 rounded-full bg-muted text-muted-foreground text-xs font-medium">
                          {index + 1}
                        </div>
                        <div className="flex-1 min-w-0 space-y-2">
                          <div className="flex items-center gap-2">
                            <div className="font-medium flex-1">{player.name}</div>
                            <Badge variant={player.isStarting === 1 ? "default" : "secondary"} className="text-xs">
                              {player.isStarting === 1 ? "Basis" : "Wissel"}
                            </Badge>
                          </div>
                          <div className="grid grid-cols-3 gap-2">
                            <Input
                              type="number"
                              min="1"
                              max="99"
                              placeholder="Rugnr."
                              value={player.jerseyNumber || ""}
                              onChange={(e) => {
                                const updated = [...awayPlayers];
                                updated[index] = { ...updated[index], jerseyNumber: e.target.value };
                                setAwayPlayers(updated);
                              }}
                              className="h-8 text-xs"
                              data-testid={`input-jersey-away-${index}`}
                            />
                            <Select
                              value={player.position || ""}
                              onValueChange={(value) => {
                                const updated = [...awayPlayers];
                                updated[index] = { ...updated[index], position: value };
                                setAwayPlayers(updated);
                              }}
                            >
                              <SelectTrigger className="h-8 text-xs" data-testid={`select-position-away-${index}`}>
                                <SelectValue placeholder="Positie..." />
                              </SelectTrigger>
                              <SelectContent>
                                {positions.map((pos) => (
                                  <SelectItem key={pos} value={pos}>
                                    {pos}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                            <Select
                              value={player.isStarting.toString()}
                              onValueChange={(value) => {
                                const updated = [...awayPlayers];
                                updated[index] = { ...updated[index], isStarting: parseInt(value) };
                                setAwayPlayers(updated);
                              }}
                            >
                              <SelectTrigger className="h-8 text-xs" data-testid={`select-status-away-${index}`}>
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="1">Basis</SelectItem>
                                <SelectItem value="0">Wissel</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>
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
                <Label>Sponsor Logo</Label>
                <input
                  type="file"
                  ref={sponsorLogoInputRef}
                  className="hidden"
                  accept="image/*"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) handleSponsorLogoUpload(file);
                  }}
                />
                <Button
                  type="button"
                  variant="outline"
                  className="w-full gap-2"
                  onClick={() => sponsorLogoInputRef.current?.click()}
                  data-testid="button-upload-sponsor-logo"
                >
                  <Upload className="h-4 w-4" />
                  {newSponsor.logo ? "Logo Geüpload" : "Upload Logo"}
                </Button>
                {newSponsor.logo && (
                  <div className="mt-2 border rounded-lg p-2 flex items-center justify-center bg-muted">
                    <img src={newSponsor.logo} alt="Preview" className="h-16 object-contain" />
                  </div>
                )}
              </div>
              <Button 
                onClick={handleAddSponsor} 
                className="w-full gap-2" 
                disabled={!newSponsor.name || !newSponsor.logo}
                data-testid="button-add-sponsor"
              >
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
