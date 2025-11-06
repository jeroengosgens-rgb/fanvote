import { useState, useEffect, useRef } from "react";
import { ArrowLeft, Plus, Loader2, Trash2, Pencil, Check, X, Upload } from "lucide-react";
import { Link, useLocation, useRoute } from "wouter";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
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
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { useToast } from "@/hooks/use-toast";
import { useLanguage } from "@/contexts/LanguageContext";
import type { Match, Player, Sponsor, MatchPrize } from "@shared/schema";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Textarea } from "@/components/ui/textarea";

export default function EditMatch() {
  const { t } = useLanguage();
  const { toast } = useToast();
  const [, setLocation] = useLocation();
  const [, params] = useRoute("/match/:id/edit");
  const matchId = params?.id;

  // Check if user is authenticated
  const { data: user, isLoading: isLoadingUser } = useQuery<{ id: string; role: string } | null>({
    queryKey: ["/api/auth/user"],
  });

  const [matchData, setMatchData] = useState({
    homeTeam: "",
    awayTeam: "",
    homeTeamLogo: "",
    awayTeamLogo: "",
    date: "",
    time: "",
    venue: "",
    homeScore: 0,
    awayScore: 0,
    gender: "male" as "male" | "female",
    matchFormat: "11v11" as "11v11" | "9v9" | "7v7" | "5v5",
  });

  const sponsorLogoInputRef = useRef<HTMLInputElement>(null);
  const prizeImageInputRef = useRef<HTMLInputElement>(null);
  const newPrizeImageInputRef = useRef<HTMLInputElement>(null);

  const [newHomePlayer, setNewHomePlayer] = useState({ name: "", position: "GK - Goalkeeper", jerseyNumber: "", isStarting: 1 });
  const [newAwayPlayer, setNewAwayPlayer] = useState({ name: "", position: "GK - Goalkeeper", jerseyNumber: "", isStarting: 1 });
  const [newSponsor, setNewSponsor] = useState({ name: "", logo: "" });
  const [editingPlayer, setEditingPlayer] = useState<string | null>(null);
  const [editPlayerData, setEditPlayerData] = useState({ name: "", position: "", jerseyNumber: "" });
  const [newPrize, setNewPrize] = useState({ position: 1, title: "", description: "", image: "" });
  const [editingPrize, setEditingPrize] = useState<string | null>(null);
  const [editPrizeData, setEditPrizeData] = useState({ title: "", description: "", image: "" });

  const positions = [
    "GK - Goalkeeper",
    "RB - Right Back",
    "RCB - Right Center Back",
    "LCB - Left Center Back",
    "LB - Left Back",
    "RWB - Right Wing Back",
    "LWB - Left Wing Back",
    "CDM - Defensive Midfielder",
    "CM - Central Midfielder",
    "CAM - Attacking Midfielder",
    "RM - Right Midfielder",
    "LM - Left Midfielder",
    "Regista",
    "Box-to-box Midfielder",
    "RW - Right Winger",
    "LW - Left Winger",
    "SS - Second Striker",
    "ST - Striker",
    "False 9",
    "Sweeper / Libero",
  ];

  // Fetch match data
  const { data, isLoading } = useQuery<{ match: Match; players: Player[]; sponsors: Sponsor[] }>({
    queryKey: ["/api/matches", matchId],
    enabled: !!matchId,
  });

  // Fetch user permissions for this match
  const { data: permissions } = useQuery<{
    roles: string[];
    isModerator: boolean;
    isTeamAEditor: boolean;
    isTeamBEditor: boolean;
    lineupLocked: boolean;
    canEditTeamA: boolean;
    canEditTeamB: boolean;
    canManageTimeline: boolean;
    canManageInvites: boolean;
    canDeleteMatch: boolean;
  }>({
    queryKey: ["/api/matches", matchId, "permissions"],
    enabled: !!matchId,
  });

  // Fetch prizes
  const { data: prizes = [] } = useQuery<MatchPrize[]>({
    queryKey: [`/api/matches/${matchId}/prizes`],
    enabled: !!matchId && permissions?.isModerator,
  });

  // Initialize form with existing data
  useEffect(() => {
    if (data?.match) {
      const match = data.match;
      let date = "";
      let time = "";
      
      if (match.matchDateTime) {
        // New format: parse matchDateTime
        const dateObj = new Date(match.matchDateTime);
        date = dateObj.toISOString().split('T')[0];
        const hours = String(dateObj.getHours()).padStart(2, '0');
        const minutes = String(dateObj.getMinutes()).padStart(2, '0');
        time = `${hours}:${minutes}`;
      } else if (match.date) {
        // Legacy format: try to parse the date string
        // Format is usually "YYYY-MM-DD HH:MM" or similar
        const trimmedDate = match.date.trim();
        const dateParts = trimmedDate.split(' ').filter(part => part.length > 0);
        if (dateParts.length >= 2) {
          date = dateParts[0]; // Date part
          time = dateParts[1]; // Time part
        } else if (dateParts.length === 1) {
          date = dateParts[0]; // Just date, no time
        }
      }

      setMatchData({
        homeTeam: match.homeTeam,
        awayTeam: match.awayTeam,
        homeTeamLogo: match.homeTeamLogo || "",
        awayTeamLogo: match.awayTeamLogo || "",
        date,
        time,
        venue: match.venue,
        homeScore: match.homeScore ?? 0,
        awayScore: match.awayScore ?? 0,
        gender: (match.gender as "male" | "female") || "male",
        matchFormat: (match.matchFormat as "11v11" | "9v9" | "7v7" | "5v5") || "11v11",
      });
    }
  }, [data]);

  // Update match mutation
  const updateMatchMutation = useMutation({
    mutationFn: async (updates: any) => {
      const response = await apiRequest("PATCH", `/api/matches/${matchId}`, updates);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/matches", matchId] });
      queryClient.invalidateQueries({ queryKey: ["/api/matches"] });
      toast({
        title: "Match Updated!",
        description: "The match has been updated successfully.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error?.message || "Could not update match.",
        variant: "destructive",
      });
    },
  });

  // Add player mutation
  const addPlayerMutation = useMutation({
    mutationFn: async (player: any) => {
      const response = await apiRequest("POST", "/api/players", player);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/matches", matchId] });
      toast({
        title: "Player Added!",
      });
    },
  });

  // Delete player mutation
  const deletePlayerMutation = useMutation({
    mutationFn: async (playerId: string) => {
      const response = await apiRequest("DELETE", `/api/players/${playerId}`);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/matches", matchId] });
      toast({
        title: "Player Removed",
      });
    },
  });

  // Update player mutation
  const updatePlayerMutation = useMutation({
    mutationFn: async ({ id, updates }: { id: string; updates: any }) => {
      const response = await apiRequest("PATCH", `/api/players/${id}`, updates);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/matches", matchId] });
      toast({
        title: "Player Updated",
        description: "The player status has been updated.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error?.message || "Could not update player.",
        variant: "destructive",
      });
    },
  });

  // Add sponsor mutation
  const addSponsorMutation = useMutation({
    mutationFn: async (sponsor: any) => {
      const response = await apiRequest("POST", "/api/sponsors", sponsor);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/matches", matchId] });
      toast({
        title: "Sponsor Added!",
      });
    },
  });

  // Delete sponsor mutation
  const deleteSponsorMutation = useMutation({
    mutationFn: async (sponsorId: string) => {
      const response = await apiRequest("DELETE", `/api/sponsors/${sponsorId}`);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/matches", matchId] });
      toast({
        title: "Sponsor Removed",
      });
    },
  });

  // Delete match mutation
  const deleteMatchMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest("DELETE", `/api/matches/${matchId}`);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/matches"] });
      toast({
        title: t("match.deleted"),
        description: t("match.deletedDesc"),
      });
      setLocation("/");
    },
    onError: (error: any) => {
      toast({
        title: t("match.deleteError"),
        description: error?.message || t("match.deleteError"),
        variant: "destructive",
      });
    },
  });

  // Prize mutations
  const savePrizeMutation = useMutation({
    mutationFn: async (prize: any) => {
      const response = await apiRequest("POST", `/api/matches/${matchId}/prizes`, prize);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/matches/${matchId}/prizes`] });
      toast({
        title: "Prize Saved",
        description: "Prize has been saved successfully.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error?.message || "Could not save prize.",
        variant: "destructive",
      });
    },
  });

  const handleUpdateMatch = async () => {
    const updates: any = {
      homeTeam: matchData.homeTeam,
      awayTeam: matchData.awayTeam,
      homeTeamLogo: matchData.homeTeamLogo || null,
      awayTeamLogo: matchData.awayTeamLogo || null,
      venue: matchData.venue,
      homeScore: matchData.homeScore,
      awayScore: matchData.awayScore,
      gender: matchData.gender,
      matchFormat: matchData.matchFormat,
    };

    // Only include date/matchDateTime if valid values are present
    if (matchData.date && matchData.time) {
      const matchDateTime = new Date(`${matchData.date}T${matchData.time}`).toISOString();
      updates.matchDateTime = matchDateTime;
      updates.date = `${matchData.date} ${matchData.time}`;
    } else if (matchData.date) {
      // Only date provided, no time
      updates.date = matchData.date;
    }
    // If neither date nor time is provided, we don't include them in the update
    // This preserves existing data in the database

    updateMatchMutation.mutate(updates);
  };

  const handleAddHomePlayer = () => {
    if (newHomePlayer.name && matchId) {
      addPlayerMutation.mutate({
        matchId,
        name: newHomePlayer.name,
        position: newHomePlayer.position,
        jerseyNumber: newHomePlayer.jerseyNumber ? parseInt(newHomePlayer.jerseyNumber) : null,
        team: "home",
        photo: null,
        isStarting: newHomePlayer.isStarting,
      });
      setNewHomePlayer({ name: "", position: "GK - Keeper", jerseyNumber: "", isStarting: 1 });
    }
  };

  const handleAddAwayPlayer = () => {
    if (newAwayPlayer.name && matchId) {
      addPlayerMutation.mutate({
        matchId,
        name: newAwayPlayer.name,
        position: newAwayPlayer.position,
        jerseyNumber: newAwayPlayer.jerseyNumber ? parseInt(newAwayPlayer.jerseyNumber) : null,
        team: "away",
        photo: null,
        isStarting: newAwayPlayer.isStarting,
      });
      setNewAwayPlayer({ name: "", position: "GK - Keeper", jerseyNumber: "", isStarting: 1 });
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

  const handleAddSponsor = () => {
    if (newSponsor.name && newSponsor.logo && matchId) {
      addSponsorMutation.mutate({
        matchId,
        name: newSponsor.name,
        logo: newSponsor.logo,
        link: null,
      });
      setNewSponsor({ name: "", logo: "" });
    }
  };

  const handlePrizeImageUpload = (file: File) => {
    if (file && file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64String = reader.result as string;
        if (editingPrize) {
          setEditPrizeData(prev => ({ ...prev, image: base64String }));
        } else {
          setNewPrize(prev => ({ ...prev, image: base64String }));
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSavePrize = () => {
    if (!matchId) return;

    const existingPrize = prizes.find(p => p.position === newPrize.position);

    const prizeData = {
      matchId,
      position: newPrize.position,
      title: newPrize.title || undefined,
      description: newPrize.description || undefined,
      image: newPrize.image || undefined,
    };

    savePrizeMutation.mutate(prizeData, {
      onSuccess: () => {
        setNewPrize({ position: 1, title: "", description: "", image: "" });
      }
    });
  };

  const handleEditPrize = (prize: MatchPrize) => {
    setEditingPrize(prize.id);
    setEditPrizeData({
      title: prize.title,
      description: prize.description || "",
      image: prize.image || "",
    });
  };

  const handleUpdatePrize = (prizeId: string, position: number) => {
    if (!matchId) return;

    const prizeData = {
      matchId,
      position,
      title: editPrizeData.title || undefined,
      description: editPrizeData.description || undefined,
      image: editPrizeData.image || undefined,
    };

    savePrizeMutation.mutate(prizeData, {
      onSuccess: () => {
        setEditingPrize(null);
        setEditPrizeData({ title: "", description: "", image: "" });
      }
    });
  };

  // Show loading while checking authentication and fetching match data
  if (isLoadingUser || isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  // Redirect to login if not authenticated
  if (!user) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center space-y-4">
          <h2 className="text-2xl font-bold">Authentication Required</h2>
          <p className="text-muted-foreground">You must be logged in to edit matches.</p>
          <Link href="/login">
            <Button>Login</Button>
          </Link>
        </div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold mb-2">Match Not Found</h2>
          <Link href="/">
            <Button>Back to Home</Button>
          </Link>
        </div>
      </div>
    );
  }

  const homePlayers = data.players.filter((p: Player) => p.team === "home");
  const awayPlayers = data.players.filter((p: Player) => p.team === "away");
  const sponsors = data.sponsors;

  return (
    <div className="min-h-screen bg-background">
      <div className="border-b">
        <div className="max-w-4xl mx-auto px-4 md:px-6 py-6">
          <Link href={`/match/${matchId}`}>
            <Button variant="ghost" className="gap-2 mb-4" data-testid="button-back">
              <ArrowLeft className="h-4 w-4" />
              Back
            </Button>
          </Link>
          <h1 className="text-3xl font-bold mb-2" data-testid="text-page-title">
            Edit Match
          </h1>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 md:px-6 py-8 space-y-6">
        {/* Match Details */}
        <Card>
          <CardHeader>
            <CardTitle>Match Details</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="homeTeam">Home Team</Label>
                <Input
                  id="homeTeam"
                  value={matchData.homeTeam}
                  onChange={(e) => setMatchData({ ...matchData, homeTeam: e.target.value })}
                  data-testid="input-home-team"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="awayTeam">Away Team</Label>
                <Input
                  id="awayTeam"
                  value={matchData.awayTeam}
                  onChange={(e) => setMatchData({ ...matchData, awayTeam: e.target.value })}
                  data-testid="input-away-team"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="homeTeamLogo">Home Team Logo</Label>
                <div className="flex items-center gap-2">
                  {matchData.homeTeamLogo && (
                    <img src={matchData.homeTeamLogo} alt="Home team logo" className="h-12 w-12 rounded-md object-contain border" />
                  )}
                  <Input
                    id="homeTeamLogo"
                    type="file"
                    accept="image/*"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) {
                        const reader = new FileReader();
                        reader.onload = (event) => {
                          setMatchData({ ...matchData, homeTeamLogo: event.target?.result as string });
                        };
                        reader.readAsDataURL(file);
                      }
                    }}
                    data-testid="input-home-team-logo"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="awayTeamLogo">Away Team Logo</Label>
                <div className="flex items-center gap-2">
                  {matchData.awayTeamLogo && (
                    <img src={matchData.awayTeamLogo} alt="Away team logo" className="h-12 w-12 rounded-md object-contain border" />
                  )}
                  <Input
                    id="awayTeamLogo"
                    type="file"
                    accept="image/*"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) {
                        const reader = new FileReader();
                        reader.onload = (event) => {
                          setMatchData({ ...matchData, awayTeamLogo: event.target?.result as string });
                        };
                        reader.readAsDataURL(file);
                      }
                    }}
                    data-testid="input-away-team-logo"
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="date">Date</Label>
                <Input
                  id="date"
                  type="date"
                  value={matchData.date}
                  onChange={(e) => setMatchData({ ...matchData, date: e.target.value })}
                  data-testid="input-date"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="time">Time</Label>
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
              <Label htmlFor="venue">Location</Label>
              <Input
                id="venue"
                value={matchData.venue}
                onChange={(e) => setMatchData({ ...matchData, venue: e.target.value })}
                data-testid="input-venue"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="gender">Gender</Label>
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
                <Label htmlFor="matchFormat">Match Format</Label>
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
                <Label htmlFor="homeScore">Home Score</Label>
                <Input
                  id="homeScore"
                  type="number"
                  min="0"
                  value={matchData.homeScore}
                  onChange={(e) => setMatchData({ ...matchData, homeScore: parseInt(e.target.value) || 0 })}
                  data-testid="input-home-score"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="awayScore">Away Score</Label>
                <Input
                  id="awayScore"
                  type="number"
                  min="0"
                  value={matchData.awayScore}
                  onChange={(e) => setMatchData({ ...matchData, awayScore: parseInt(e.target.value) || 0 })}
                  data-testid="input-away-score"
                />
              </div>
            </div>

            <div className="flex gap-2">
              <Button 
                onClick={handleUpdateMatch} 
                disabled={updateMatchMutation.isPending}
                data-testid="button-update-match"
                className="flex-1"
              >
                {updateMatchMutation.isPending ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
                {t("match.updateMatch")}
              </Button>
              
              {permissions?.canDeleteMatch && (
                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button 
                      variant="destructive"
                      disabled={deleteMatchMutation.isPending}
                      data-testid="button-delete-match"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>{t("match.deleteConfirm")}</AlertDialogTitle>
                      <AlertDialogDescription>
                        {t("match.deleteConfirmDesc")}
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>{t("common.cancel")}</AlertDialogCancel>
                      <AlertDialogAction 
                        onClick={() => deleteMatchMutation.mutate()}
                        className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                        data-testid="button-confirm-delete"
                      >
                        {deleteMatchMutation.isPending ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
                        {t("match.deleteMatch")}
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Players */}
        <Card>
          <CardHeader>
            <CardTitle>{t("player.players")}</CardTitle>
          </CardHeader>
          <CardContent>
            {permissions?.lineupLocked && !permissions?.isModerator && (
              <div className="mb-4 p-4 bg-amber-50 dark:bg-amber-950 border border-amber-200 dark:border-amber-800 rounded-lg">
                <p className="text-sm text-amber-800 dark:text-amber-200">
                  {t("permissions.lineupLocked")}
                </p>
              </div>
            )}
            {/* If user can edit both teams, show tabs. If only one team, show that team without tabs */}
            {permissions?.canEditTeamA && permissions?.canEditTeamB ? (
              <Tabs defaultValue="home">
                <TabsList className="grid w-full grid-cols-2">
                  <TabsTrigger value="home" data-testid="tab-home-players">
                    {matchData.homeTeam || t("match.homeTeam")}
                  </TabsTrigger>
                  <TabsTrigger value="away" data-testid="tab-away-players">
                    {matchData.awayTeam || t("match.awayTeam")}
                  </TabsTrigger>
                </TabsList>
              
              <TabsContent value="home" className="space-y-4">
                <div className="space-y-2">
                  {homePlayers.map((player, index) => (
                    <div key={player.id} className="flex items-center gap-3 p-3 border rounded-lg">
                      <div className="flex-shrink-0 flex items-center justify-center w-6 h-6 rounded-full bg-muted text-muted-foreground text-xs font-medium">
                        {index + 1}
                      </div>
                      {editingPlayer === player.id ? (
                        <>
                          <div className="flex-1 grid grid-cols-3 gap-2">
                            <Input
                              value={editPlayerData.name}
                              onChange={(e) => setEditPlayerData({ ...editPlayerData, name: e.target.value })}
                              placeholder="Naam"
                              data-testid={`input-edit-player-name-${player.id}`}
                            />
                            <Select
                              value={editPlayerData.position}
                              onValueChange={(value) => setEditPlayerData({ ...editPlayerData, position: value })}
                            >
                              <SelectTrigger data-testid={`select-edit-player-position-${player.id}`}>
                                <SelectValue placeholder="Positie" />
                              </SelectTrigger>
                              <SelectContent>
                                {positions.map((pos) => (
                                  <SelectItem key={pos} value={pos}>{pos}</SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                            <Input
                              type="number"
                              value={editPlayerData.jerseyNumber}
                              onChange={(e) => setEditPlayerData({ ...editPlayerData, jerseyNumber: e.target.value })}
                              placeholder="Nummer"
                              data-testid={`input-edit-player-number-${player.id}`}
                            />
                          </div>
                          <Button
                            size="sm"
                            onClick={() => {
                              updatePlayerMutation.mutate({
                                id: player.id,
                                updates: {
                                  name: editPlayerData.name,
                                  position: editPlayerData.position,
                                  jerseyNumber: parseInt(editPlayerData.jerseyNumber) || null,
                                }
                              });
                              setEditingPlayer(null);
                            }}
                            data-testid={`button-save-player-${player.id}`}
                          >
                            <Check className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => setEditingPlayer(null)}
                            data-testid={`button-cancel-edit-${player.id}`}
                          >
                            <X className="h-4 w-4" />
                          </Button>
                        </>
                      ) : (
                        <>
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-1">
                              <span className="font-semibold">{player.name}</span>
                              {player.jerseyNumber && <Badge variant="outline">#{player.jerseyNumber}</Badge>}
                              <Badge 
                                variant={player.isStarting === 1 ? "default" : "secondary"} 
                                className="text-xs cursor-pointer hover-elevate active-elevate-2"
                                onClick={() => {
                                  const newStatus = player.isStarting === 1 ? 0 : 1;
                                  updatePlayerMutation.mutate({
                                    id: player.id,
                                    updates: { isStarting: newStatus }
                                  });
                                }}
                                data-testid={`badge-toggle-status-${player.id}`}
                              >
                                {player.isStarting === 1 ? t("player.starting") : t("player.substitute")}
                              </Badge>
                            </div>
                            <div className="text-sm text-muted-foreground">
                              {player.position === "Positie niet ingevuld" ? t("player.positionNotSet") : player.position}
                            </div>
                          </div>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => {
                              setEditingPlayer(player.id);
                              setEditPlayerData({
                                name: player.name,
                                position: player.position || "GK - Keeper",
                                jerseyNumber: player.jerseyNumber?.toString() || "",
                              });
                            }}
                            data-testid={`button-edit-player-${player.id}`}
                          >
                            <Pencil className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => deletePlayerMutation.mutate(player.id)}
                            data-testid={`button-delete-player-${player.id}`}
                          >
                            <Trash2 className="h-4 w-4 text-destructive" />
                          </Button>
                        </>
                      )}
                    </div>
                  ))}
                </div>

                <div className="border-t pt-4 space-y-4">
                  <h4 className="font-semibold">{t("player.addPlayer")}</h4>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                    <Input
                      placeholder={t("player.name")}
                      value={newHomePlayer.name}
                      onChange={(e) => setNewHomePlayer({ ...newHomePlayer, name: e.target.value })}
                      data-testid="input-new-home-player-name"
                    />
                    <Select
                      value={newHomePlayer.position}
                      onValueChange={(value) => setNewHomePlayer({ ...newHomePlayer, position: value })}
                    >
                      <SelectTrigger data-testid="select-new-home-player-position">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {positions.map((pos) => (
                          <SelectItem key={pos} value={pos}>{pos}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <Input
                      placeholder={t("player.number")}
                      type="number"
                      value={newHomePlayer.jerseyNumber}
                      onChange={(e) => setNewHomePlayer({ ...newHomePlayer, jerseyNumber: e.target.value })}
                      data-testid="input-new-home-player-number"
                    />
                    <Select
                      value={newHomePlayer.isStarting.toString()}
                      onValueChange={(value) => setNewHomePlayer({ ...newHomePlayer, isStarting: parseInt(value) })}
                    >
                      <SelectTrigger data-testid="select-new-home-player-status">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="1">{t("player.starting")}</SelectItem>
                        <SelectItem value="0">{t("player.substitute")}</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <Button onClick={handleAddHomePlayer} disabled={!newHomePlayer.name || addPlayerMutation.isPending} data-testid="button-add-home-player">
                    <Plus className="h-4 w-4 mr-2" />
                    {t("common.add")}
                  </Button>
                </div>
              </TabsContent>

              <TabsContent value="away" className="space-y-4">
                <div className="space-y-2">
                  {awayPlayers.map((player, index) => (
                    <div key={player.id} className="flex items-center gap-3 p-3 border rounded-lg">
                      <div className="flex-shrink-0 flex items-center justify-center w-6 h-6 rounded-full bg-muted text-muted-foreground text-xs font-medium">
                        {index + 1}
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="font-semibold">{player.name}</span>
                          {player.jerseyNumber && <Badge variant="outline">#{player.jerseyNumber}</Badge>}
                          <Badge 
                            variant={player.isStarting === 1 ? "default" : "secondary"} 
                            className="text-xs cursor-pointer hover-elevate active-elevate-2"
                            onClick={() => {
                              const newStatus = player.isStarting === 1 ? 0 : 1;
                              updatePlayerMutation.mutate({
                                id: player.id,
                                updates: { isStarting: newStatus }
                              });
                            }}
                            data-testid={`badge-toggle-status-${player.id}`}
                          >
                            {player.isStarting === 1 ? t("player.starting") : t("player.substitute")}
                          </Badge>
                        </div>
                        <div className="text-sm text-muted-foreground">
                          {player.position === "Positie niet ingevuld" ? t("player.positionNotSet") : player.position}
                        </div>
                      </div>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => deletePlayerMutation.mutate(player.id)}
                        data-testid={`button-delete-player-${player.id}`}
                      >
                        <Trash2 className="h-4 w-4 text-destructive" />
                      </Button>
                    </div>
                  ))}
                </div>

                <div className="border-t pt-4 space-y-4">
                  <h4 className="font-semibold">{t("player.addPlayer")}</h4>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                    <Input
                      placeholder={t("player.name")}
                      value={newAwayPlayer.name}
                      onChange={(e) => setNewAwayPlayer({ ...newAwayPlayer, name: e.target.value })}
                      data-testid="input-new-away-player-name"
                    />
                    <Select
                      value={newAwayPlayer.position}
                      onValueChange={(value) => setNewAwayPlayer({ ...newAwayPlayer, position: value })}
                    >
                      <SelectTrigger data-testid="select-new-away-player-position">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {positions.map((pos) => (
                          <SelectItem key={pos} value={pos}>{pos}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <Input
                      placeholder={t("player.number")}
                      type="number"
                      value={newAwayPlayer.jerseyNumber}
                      onChange={(e) => setNewAwayPlayer({ ...newAwayPlayer, jerseyNumber: e.target.value })}
                      data-testid="input-new-away-player-number"
                    />
                    <Select
                      value={newAwayPlayer.isStarting.toString()}
                      onValueChange={(value) => setNewAwayPlayer({ ...newAwayPlayer, isStarting: parseInt(value) })}
                    >
                      <SelectTrigger data-testid="select-new-away-player-status">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="1">{t("player.starting")}</SelectItem>
                        <SelectItem value="0">{t("player.substitute")}</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <Button onClick={handleAddAwayPlayer} disabled={!newAwayPlayer.name || addPlayerMutation.isPending} data-testid="button-add-away-player">
                    <Plus className="h-4 w-4 mr-2" />
                    {t("common.add")}
                  </Button>
                </div>
              </TabsContent>
            </Tabs>
            ) : permissions?.canEditTeamA ? (
              // Only Team A editable (Team A Editor)
              <div className="space-y-4">
                <h3 className="font-semibold text-lg">{matchData.homeTeam || t("match.homeTeam")}</h3>
                <div className="space-y-2">
                  {homePlayers.map((player, index) => (
                    <div key={player.id} className="flex items-center gap-3 p-3 border rounded-lg">
                      <div className="flex-shrink-0 flex items-center justify-center w-6 h-6 rounded-full bg-muted text-muted-foreground text-xs font-medium">
                        {index + 1}
                      </div>
                      {editingPlayer === player.id ? (
                        <>
                          <div className="flex-1 grid grid-cols-3 gap-2">
                            <Input
                              value={editPlayerData.name}
                              onChange={(e) => setEditPlayerData({ ...editPlayerData, name: e.target.value })}
                              placeholder="Naam"
                              data-testid={`input-edit-player-name-${player.id}`}
                            />
                            <Select
                              value={editPlayerData.position}
                              onValueChange={(value) => setEditPlayerData({ ...editPlayerData, position: value })}
                            >
                              <SelectTrigger data-testid={`select-edit-player-position-${player.id}`}>
                                <SelectValue placeholder="Positie" />
                              </SelectTrigger>
                              <SelectContent>
                                {positions.map((pos) => (
                                  <SelectItem key={pos} value={pos}>{pos}</SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                            <Input
                              type="number"
                              value={editPlayerData.jerseyNumber}
                              onChange={(e) => setEditPlayerData({ ...editPlayerData, jerseyNumber: e.target.value })}
                              placeholder="Nummer"
                              data-testid={`input-edit-player-number-${player.id}`}
                            />
                          </div>
                          <Button
                            size="sm"
                            onClick={() => {
                              updatePlayerMutation.mutate({
                                id: player.id,
                                updates: {
                                  name: editPlayerData.name,
                                  position: editPlayerData.position,
                                  jerseyNumber: parseInt(editPlayerData.jerseyNumber) || null,
                                }
                              });
                              setEditingPlayer(null);
                            }}
                            data-testid={`button-save-player-${player.id}`}
                          >
                            <Check className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => setEditingPlayer(null)}
                            data-testid={`button-cancel-edit-${player.id}`}
                          >
                            <X className="h-4 w-4" />
                          </Button>
                        </>
                      ) : (
                        <>
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-1">
                              <span className="font-semibold">{player.name}</span>
                              {player.jerseyNumber && <Badge variant="outline">#{player.jerseyNumber}</Badge>}
                              <Badge 
                                variant={player.isStarting === 1 ? "default" : "secondary"} 
                                className="text-xs cursor-pointer hover-elevate active-elevate-2"
                                onClick={() => {
                                  const newStatus = player.isStarting === 1 ? 0 : 1;
                                  updatePlayerMutation.mutate({
                                    id: player.id,
                                    updates: { isStarting: newStatus }
                                  });
                                }}
                                data-testid={`badge-toggle-status-${player.id}`}
                              >
                                {player.isStarting === 1 ? t("player.starting") : t("player.substitute")}
                              </Badge>
                            </div>
                            <div className="text-sm text-muted-foreground">
                              {player.position === "Positie niet ingevuld" ? t("player.positionNotSet") : player.position}
                            </div>
                          </div>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => {
                              setEditingPlayer(player.id);
                              setEditPlayerData({
                                name: player.name,
                                position: player.position || "GK - Keeper",
                                jerseyNumber: player.jerseyNumber?.toString() || "",
                              });
                            }}
                            data-testid={`button-edit-player-${player.id}`}
                          >
                            <Pencil className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => deletePlayerMutation.mutate(player.id)}
                            data-testid={`button-delete-player-${player.id}`}
                          >
                            <Trash2 className="h-4 w-4 text-destructive" />
                          </Button>
                        </>
                      )}
                    </div>
                  ))}
                </div>

                <div className="border-t pt-4 space-y-4">
                  <h4 className="font-semibold">{t("player.addPlayer")}</h4>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                    <Input
                      placeholder={t("player.name")}
                      value={newHomePlayer.name}
                      onChange={(e) => setNewHomePlayer({ ...newHomePlayer, name: e.target.value })}
                      data-testid="input-new-home-player-name"
                    />
                    <Select
                      value={newHomePlayer.position}
                      onValueChange={(value) => setNewHomePlayer({ ...newHomePlayer, position: value })}
                    >
                      <SelectTrigger data-testid="select-new-home-player-position">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {positions.map((pos) => (
                          <SelectItem key={pos} value={pos}>{pos}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <Input
                      placeholder={t("player.number")}
                      type="number"
                      value={newHomePlayer.jerseyNumber}
                      onChange={(e) => setNewHomePlayer({ ...newHomePlayer, jerseyNumber: e.target.value })}
                      data-testid="input-new-home-player-number"
                    />
                    <Select
                      value={newHomePlayer.isStarting.toString()}
                      onValueChange={(value) => setNewHomePlayer({ ...newHomePlayer, isStarting: parseInt(value) })}
                    >
                      <SelectTrigger data-testid="select-new-home-player-status">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="1">{t("player.starting")}</SelectItem>
                        <SelectItem value="0">{t("player.substitute")}</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <Button onClick={handleAddHomePlayer} disabled={!newHomePlayer.name || addPlayerMutation.isPending} data-testid="button-add-home-player">
                    <Plus className="h-4 w-4 mr-2" />
                    {t("common.add")}
                  </Button>
                </div>
              </div>
            ) : permissions?.canEditTeamB ? (
              // Only Team B editable (Team B Editor)
              <div className="space-y-4">
                <h3 className="font-semibold text-lg">{matchData.awayTeam || t("match.awayTeam")}</h3>
                <div className="space-y-2">
                  {awayPlayers.map((player, index) => (
                    <div key={player.id} className="flex items-center gap-3 p-3 border rounded-lg">
                      <div className="flex-shrink-0 flex items-center justify-center w-6 h-6 rounded-full bg-muted text-muted-foreground text-xs font-medium">
                        {index + 1}
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="font-semibold">{player.name}</span>
                          {player.jerseyNumber && <Badge variant="outline">#{player.jerseyNumber}</Badge>}
                          <Badge 
                            variant={player.isStarting === 1 ? "default" : "secondary"} 
                            className="text-xs cursor-pointer hover-elevate active-elevate-2"
                            onClick={() => {
                              const newStatus = player.isStarting === 1 ? 0 : 1;
                              updatePlayerMutation.mutate({
                                id: player.id,
                                updates: { isStarting: newStatus }
                              });
                            }}
                            data-testid={`badge-toggle-status-${player.id}`}
                          >
                            {player.isStarting === 1 ? t("player.starting") : t("player.substitute")}
                          </Badge>
                        </div>
                        <div className="text-sm text-muted-foreground">
                          {player.position === "Positie niet ingevuld" ? t("player.positionNotSet") : player.position}
                        </div>
                      </div>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => deletePlayerMutation.mutate(player.id)}
                        data-testid={`button-delete-player-${player.id}`}
                      >
                        <Trash2 className="h-4 w-4 text-destructive" />
                      </Button>
                    </div>
                  ))}
                </div>

                <div className="border-t pt-4 space-y-4">
                  <h4 className="font-semibold">{t("player.addPlayer")}</h4>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                    <Input
                      placeholder={t("player.name")}
                      value={newAwayPlayer.name}
                      onChange={(e) => setNewAwayPlayer({ ...newAwayPlayer, name: e.target.value })}
                      data-testid="input-new-away-player-name"
                    />
                    <Select
                      value={newAwayPlayer.position}
                      onValueChange={(value) => setNewAwayPlayer({ ...newAwayPlayer, position: value })}
                    >
                      <SelectTrigger data-testid="select-new-away-player-position">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {positions.map((pos) => (
                          <SelectItem key={pos} value={pos}>{pos}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <Input
                      placeholder={t("player.number")}
                      type="number"
                      value={newAwayPlayer.jerseyNumber}
                      onChange={(e) => setNewAwayPlayer({ ...newAwayPlayer, jerseyNumber: e.target.value })}
                      data-testid="input-new-away-player-number"
                    />
                    <Select
                      value={newAwayPlayer.isStarting.toString()}
                      onValueChange={(value) => setNewAwayPlayer({ ...newAwayPlayer, isStarting: parseInt(value) })}
                    >
                      <SelectTrigger data-testid="select-new-away-player-status">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="1">{t("player.starting")}</SelectItem>
                        <SelectItem value="0">{t("player.substitute")}</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <Button onClick={handleAddAwayPlayer} disabled={!newAwayPlayer.name || addPlayerMutation.isPending} data-testid="button-add-away-player">
                    <Plus className="h-4 w-4 mr-2" />
                    {t("common.add")}
                  </Button>
                </div>
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">{t("permissions.noEditPermission")}</p>
            )}
          </CardContent>
        </Card>

        {/* Sponsors */}
        <Card>
          <CardHeader>
            <CardTitle>{t("sponsor.sponsors")}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              {sponsors.map((sponsor) => (
                <div key={sponsor.id} className="flex items-center justify-between p-3 border rounded-lg">
                  <div className="flex items-center gap-3">
                    {sponsor.logo && <img src={sponsor.logo} alt={sponsor.name} className="h-10 w-10 object-contain" />}
                    <span className="font-semibold">{sponsor.name}</span>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => deleteSponsorMutation.mutate(sponsor.id)}
                    data-testid={`button-delete-sponsor-${sponsor.id}`}
                  >
                    <Trash2 className="h-4 w-4 text-destructive" />
                  </Button>
                </div>
              ))}
            </div>

            <div className="border-t pt-4 space-y-4">
              <h4 className="font-semibold">{t("sponsor.addSponsor")}</h4>
              <div className="space-y-3">
                <Input
                  placeholder={t("sponsor.name")}
                  value={newSponsor.name}
                  onChange={(e) => setNewSponsor({ ...newSponsor, name: e.target.value })}
                  data-testid="input-new-sponsor-name"
                />
                <div className="space-y-2">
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
                    {newSponsor.logo ? "Logo Uploaded" : "Upload Logo"}
                  </Button>
                  {newSponsor.logo && (
                    <div className="border rounded-lg p-2 flex items-center justify-center bg-muted">
                      <img src={newSponsor.logo} alt="Preview" className="h-16 object-contain" />
                    </div>
                  )}
                </div>
              </div>
              <Button 
                onClick={handleAddSponsor} 
                disabled={!newSponsor.name || !newSponsor.logo || addSponsorMutation.isPending} 
                data-testid="button-add-sponsor"
              >
                <Plus className="h-4 w-4 mr-2" />
                {t("common.add")}
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Prize Cabinet - Only visible to moderators */}
        {permissions?.isModerator && (
          <Card data-testid="prize-management">
            <CardHeader>
              <CardTitle>Prize Cabinet Management</CardTitle>
              <p className="text-sm text-muted-foreground mt-1">
                Configure up to 5 prizes for top participants. Default prizes shown if not customized.
              </p>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Current Prizes */}
              <div className="space-y-3">
                <h4 className="font-semibold text-sm">Current Prizes</h4>
                {[1, 2, 3, 4, 5].map(position => {
                  const prize = prizes.find(p => p.position === position);
                  const isDefault = prize?.id.startsWith('default-');
                  const isEditing = editingPrize === prize?.id;

                  return (
                    <div key={position} className="border rounded-lg p-4 space-y-3" data-testid={`prize-slot-${position}`}>
                      <div className="flex items-center justify-between">
                        <Badge variant={position === 1 ? "default" : "secondary"}>
                          Position #{position}
                        </Badge>
                        {prize && !isDefault && !isEditing && (
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleEditPrize(prize)}
                            data-testid={`button-edit-prize-${position}`}
                          >
                            <Pencil className="h-4 w-4" />
                          </Button>
                        )}
                      </div>

                      {isEditing && prize ? (
                        <div className="space-y-3">
                          <Input
                            placeholder="Prize Title"
                            value={editPrizeData.title}
                            onChange={(e) => setEditPrizeData({ ...editPrizeData, title: e.target.value })}
                            data-testid={`input-edit-prize-title-${position}`}
                          />
                          <Textarea
                            placeholder="Prize Description"
                            value={editPrizeData.description}
                            onChange={(e) => setEditPrizeData({ ...editPrizeData, description: e.target.value })}
                            rows={2}
                            data-testid={`textarea-edit-prize-description-${position}`}
                          />
                          <div className="space-y-2">
                            <input
                              type="file"
                              ref={prizeImageInputRef}
                              className="hidden"
                              accept="image/*"
                              onChange={(e) => {
                                const file = e.target.files?.[0];
                                if (file) handlePrizeImageUpload(file);
                              }}
                            />
                            <Button
                              type="button"
                              variant="outline"
                              className="w-full gap-2"
                              onClick={() => prizeImageInputRef.current?.click()}
                              data-testid={`button-upload-prize-image-${position}`}
                            >
                              <Upload className="h-4 w-4" />
                              {editPrizeData.image ? "Image Uploaded" : "Upload Prize Image"}
                            </Button>
                            {editPrizeData.image && (
                              <div className="border rounded-lg p-2 flex items-center justify-center bg-muted">
                                <img src={editPrizeData.image} alt="Prize preview" className="h-20 object-contain" />
                              </div>
                            )}
                          </div>
                          <div className="flex gap-2">
                            <Button
                              onClick={() => handleUpdatePrize(prize.id, position)}
                              disabled={savePrizeMutation.isPending}
                              data-testid={`button-save-prize-${position}`}
                            >
                              <Check className="h-4 w-4 mr-2" />
                              Save
                            </Button>
                            <Button
                              variant="ghost"
                              onClick={() => {
                                setEditingPrize(null);
                                setEditPrizeData({ title: "", description: "", image: "" });
                              }}
                              data-testid={`button-cancel-prize-${position}`}
                            >
                              <X className="h-4 w-4 mr-2" />
                              Cancel
                            </Button>
                          </div>
                        </div>
                      ) : (
                        <div className="space-y-2">
                          {prize && prize.image && !isDefault && (
                            <div className="flex items-center gap-3">
                              <img src={prize.image} alt={prize.title} className="h-16 w-16 object-cover rounded border" />
                            </div>
                          )}
                          <div className={isDefault ? "italic text-muted-foreground" : ""}>
                            <div className="font-semibold">{prize?.title || `Default Prize #${position}`}</div>
                            {prize?.description && <div className="text-sm text-muted-foreground mt-1">{prize.description}</div>}
                          </div>
                          {!prize && (
                            <p className="text-sm text-muted-foreground">No custom prize set (default will be used)</p>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              {/* Add New Prize */}
              <div className="border-t pt-6 space-y-4">
                <h4 className="font-semibold">Customize Prize</h4>
                <div className="space-y-3">
                  <div className="space-y-2">
                    <Label htmlFor="prize-position">Position (1-5)</Label>
                    <Select
                      value={newPrize.position.toString()}
                      onValueChange={(value) => setNewPrize({ ...newPrize, position: parseInt(value) })}
                    >
                      <SelectTrigger data-testid="select-prize-position">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="1">1st Place</SelectItem>
                        <SelectItem value="2">2nd Place</SelectItem>
                        <SelectItem value="3">3rd Place</SelectItem>
                        <SelectItem value="4">4th Place</SelectItem>
                        <SelectItem value="5">5th Place</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="prize-title">Prize Title</Label>
                    <Input
                      id="prize-title"
                      placeholder="e.g., Match Champion Jersey"
                      value={newPrize.title}
                      onChange={(e) => setNewPrize({ ...newPrize, title: e.target.value })}
                      data-testid="input-prize-title"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="prize-description">Description (Optional)</Label>
                    <Textarea
                      id="prize-description"
                      placeholder="Describe the prize..."
                      value={newPrize.description}
                      onChange={(e) => setNewPrize({ ...newPrize, description: e.target.value })}
                      rows={2}
                      data-testid="textarea-prize-description"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label>Prize Image (Optional)</Label>
                    <input
                      type="file"
                      ref={newPrizeImageInputRef}
                      className="hidden"
                      accept="image/*"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) handlePrizeImageUpload(file);
                      }}
                    />
                    <Button
                      type="button"
                      variant="outline"
                      className="w-full gap-2"
                      onClick={() => newPrizeImageInputRef.current?.click()}
                      data-testid="button-upload-new-prize-image"
                    >
                      <Upload className="h-4 w-4" />
                      {newPrize.image ? "Image Uploaded" : "Upload Prize Image"}
                    </Button>
                    {newPrize.image && (
                      <div className="border rounded-lg p-2 flex items-center justify-center bg-muted">
                        <img src={newPrize.image} alt="Prize preview" className="h-20 object-contain" />
                      </div>
                    )}
                  </div>

                  <Button 
                    onClick={handleSavePrize} 
                    disabled={!newPrize.title || savePrizeMutation.isPending}
                    className="w-full"
                    data-testid="button-save-new-prize"
                  >
                    <Plus className="h-4 w-4 mr-2" />
                    Save Prize
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
