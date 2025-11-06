import { createContext, useContext, useState, useEffect } from "react";

type Language = "en" | "nl";

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: string) => string;
}

const translations = {
  en: {
    // Navigation
    "nav.home": "Home",
    "nav.matches": "Matches",
    "nav.blog": "Blog",
    "nav.backToMatches": "Back to Matches",
    
    // Common
    "common.loading": "Loading...",
    "common.search": "Search...",
    "common.share": "Share",
    "common.follow": "Follow",
    "common.following": "Following",
    "common.cancel": "Cancel",
    "common.save": "Save",
    "common.delete": "Delete",
    "common.edit": "Edit",
    "common.add": "Add",
    "common.backToMatches": "Back to Matches",
    "common.backToHome": "Back to Home",
    "common.redirecting": "Redirecting",
    "common.error": "Error",
    
    // Auth
    "auth.login": "Log In",
    "auth.logout": "Log Out",
    "auth.loginRequired": "Login required",
    "auth.loginRequiredDesc": "You must be logged in for this action.",
    "auth.register": "Register",
    "auth.noAccount": "Don't have an account?",
    "auth.haveAccount": "Already have an account?",
    "auth.createAccount": "Create Account",
    "auth.loginTitle": "Login to FanVote",
    "auth.loginDescription": "Enter your email and password to access your account",
    "auth.registerDescription": "Enter your details to create your account",
    "auth.firstName": "First Name",
    "auth.lastName": "Last Name",
    "auth.email": "Email",
    "auth.password": "Password",
    "auth.passwordRequirements": "Password must contain uppercase, lowercase, and number",
    "auth.registerSuccess": "Registration successful",
    "auth.welcomeMessage": "Welcome to FanVote!",
    "auth.registerFailed": "Registration failed",
    "auth.emailTaken": "Email already registered",
    "auth.loginSuccess": "Login successful",
    "auth.welcomeBack": "Welcome back!",
    "auth.loginFailed": "Login failed",
    "auth.invalidCredentials": "Invalid email or password",
    "auth.logoutSuccess": "Logged out",
    "auth.goodbye": "See you soon!",
    "auth.logoutFailed": "Logout failed",
    "auth.tryAgain": "Please try again",
    
    // Match Status
    "status.upcoming": "UPCOMING",
    "status.live": "LIVE",
    "status.completed": "COMPLETED",
    "status.finished": "FINISHED",
    
    // Match Card
    "match.voteNow": "Go To Match",
    "match.viewWinner": "View Winner",
    "match.rankings": "Rankings",
    "match.openMatch": "Open Match",
    "match.currentTop3": "Current Top 3",
    "match.points": "pts",
    "match.notFound": "Match not found",
    "match.searchPlaceholder": "Search matches...",
    "match.addMatch": "Add Match",
    "match.editMatch": "Edit Match",
    "match.updateMatch": "Update Match",
    "match.updated": "Match updated!",
    "match.updatedDesc": "The match has been successfully updated.",
    "match.updateError": "Could not update match.",
    "match.deleteMatch": "Delete Match",
    "match.deleteConfirm": "Are you sure you want to delete this match?",
    "match.deleteConfirmDesc": "This action cannot be undone. This will permanently delete the match and all related data.",
    "match.deleted": "Match deleted!",
    "match.deletedDesc": "The match has been successfully deleted.",
    "match.deleteError": "Could not delete match.",
    "match.addPlayer": "Add Player",
    "match.addSponsor": "Add Sponsor",
    "match.details": "Match Details",
    "match.homeTeam": "Home Team",
    "match.awayTeam": "Away Team",
    "match.date": "Date",
    "match.time": "Time",
    "match.venue": "Venue",
    "match.sponsors": "Sponsors",
    "match.newMatch": "Add New Match",
    "match.teamName": "Team Name",
    "match.teamNamePlaceholder": "E.g. Ajax, Feyenoord",
    "match.awayTeamPlaceholder": "E.g. PSV, AZ",
    "match.ageCategory": "Age Category",
    "match.teamNumber": "Team Number",
    "match.uploadLogo": "Upload Logo",
    "match.example": "Example",
    "match.locationPlaceholder": "Enter location name or address",
    "match.nextPlayers": "Next: Add Players",
    "match.players": "Players",
    "match.oneByOne": "One by one",
    "match.bulkAdd": "Bulk add",
    "match.playersOneName": "Players (one name per line)",
    "match.playersPlaceholder": "Paste all player names (one per line). You can fill positions later.",
    "match.jerseyNo": "Jersey #",
    "match.positionOptional": "Position (optional)",
    "match.addPlayerButton": "Add Player",
    "match.addMorePlayers": "Add More Players",
    "match.updateMatchButton": "Update Match",
    "match.sponsorName": "Sponsor Name",
    "match.sponsorNamePlaceholder": "Sponsor name",
    "match.logoUrl": "Logo URL (optional)",
    "match.createMatch": "Create Match",
    "match.back": "Back",
    "match.nextSponsors": "Next: Add Sponsors",
    "match.fullRankings": "Full Rankings",
    "match.noMatches": "No matches found",
    "match.noMatchesFilter": "No matches found for this filter",
    "match.goals": "Goals",
    "match.starting": "Starting",
    "match.substitute": "Substitute",
    
    // Timeline
    "timeline.title": "Match Timeline",
    "timeline.addEvent": "Add Event",
    "timeline.eventAdded": "Event added!",
    "timeline.eventAddedDesc": "The timeline event has been added.",
    "timeline.eventDeleted": "Event deleted!",
    "timeline.eventDeletedDesc": "The timeline event has been removed.",
    "timeline.eventError": "Could not add event. Please try again.",
    "timeline.deleteConfirm": "Are you sure you want to delete this event?",
    "timeline.noEvents": "No timeline events yet",
    "timeline.start_first_half": "Start Match",
    "timeline.end_first_half": "End 1st Half",
    "timeline.halftime": "Half Time",
    "timeline.start_second_half": "Start 2nd Half",
    "timeline.end_match": "End Match",
    "timeline.goal": "Goal",
    "timeline.substitution": "Substitution",
    "timeline.minute": "Minute",
    "timeline.team": "Team",
    "timeline.playerName": "Player Name",
    "timeline.playerIn": "Player In",
    "timeline.playerOut": "Player Out",
    "timeline.eventType": "Event Type",
    "timeline.home": "Home",
    "timeline.away": "Away",
    "timeline.selectTeamFirst": "Select team first",
    "timeline.noPlayers": "No players available",
    "timeline.assist": "Assist",
    "timeline.optional": "optional",
    "timeline.noAssist": "No assist",
    
    // How it Works
    "howItWorks.title": "How it Works",
    "howItWorks.subtitle": "Get started in three simple steps",
    "howItWorks.step1Title": "Add Match",
    "howItWorks.step1Desc": "Create a match by adding teams, players, date, time and location. Set up your match in minutes and turn it into an experience with fan votes, predictions and prizes.",
    "howItWorks.step2Title": "Share Match",
    "howItWorks.step2Desc": "Share the match with fans, friends and family. Turn every game into a shared experience where everyone can vote, predict and play for prizes.",
    "howItWorks.step3Title": "Vote!",
    "howItWorks.step3Desc": "Let fans vote for the best players and predict what will happen next. Rankings update live as fans make their choices and compete for prizes.",
    
    // Match Detail
    "match.teams": "Teams & Players",
    "match.teamsPlayers": "Teams & Players",
    "match.comments": "Comments",
    "match.noVotes": "No votes yet for this match",
    "match.position": "Position",
    "match.number": "Number",
    "match.jerseyNumber": "Jersey #",
    "match.minutesPlayed": "Minutes Played",
    "match.finalScore": "Final Score",
    "match.fullTime": "Full Time",
    "match.minute": "min",
    
    // Player
    "player.players": "Players",
    "player.name": "Name",
    "player.number": "Number",
    "player.position": "Position",
    "player.addPlayer": "Add Player",
    "player.starting": "Starting",
    "player.substitute": "Substitute",
    "player.positionNotSet": "Position not selected",
    
    // Sponsor
    "sponsor.sponsors": "Sponsors",
    "sponsor.name": "Name",
    "sponsor.logoUrl": "Logo URL",
    "sponsor.addSponsor": "Add Sponsor",
    
    // Voting
    "vote.title": "Vote for Best Players",
    "vote.selectBest": "Select Best Player",
    "vote.selectSecond": "Select Second Best",
    "vote.selectThird": "Select Third Best",
    "vote.submitVote": "Submit Vote",
    "vote.votingNotStarted": "Voting Not Started",
    "vote.votingNotStartedDesc": "Voting has not started yet for this match.",
    "vote.votingClosed": "Voting Closed",
    "vote.votingClosedDesc": "Voting has closed for this match.",
    "vote.success": "Vote submitted!",
    "vote.successDesc": "Your vote has been recorded.",
    "vote.error": "Voting failed",
    "vote.alreadyVoted": "Already voted",
    "vote.alreadyVotedDesc": "You have already voted for this match.",
    
    // Reactions
    "reaction.like": "Like",
    "reaction.love": "Love",
    "reaction.fire": "Fire",
    "reaction.top": "Top",
    "reaction.added": "Reaction added!",
    "reaction.removed": "Reaction removed",
    "reaction.error": "Could not add reaction. Please try again.",
    
    // Comments
    "comment.addComment": "Post Comment",
    "comment.writeComment": "Write a comment...",
    "comment.added": "Comment added!",
    "comment.addedDesc": "Your comment has been posted.",
    "comment.updated": "Comment updated!",
    "comment.updatedDesc": "Your comment has been updated.",
    "comment.deleted": "Comment deleted!",
    "comment.deletedDesc": "Your comment has been removed.",
    "comment.error": "Error",
    "comment.deleteError": "Could not delete comment. Please try again.",
    "comment.updateError": "Could not update comment. Please try again.",
    "comment.deleteConfirm": "Are you sure you want to delete this comment?",
    "comment.like": "Like",
    "comment.liked": "Liked",
    
    // Follow
    "follow.success": "Followed!",
    "follow.successDesc": "You are now following this match.",
    "follow.unfollowSuccess": "Unfollowed",
    "follow.unfollowDesc": "You have unfollowed this match.",
    "follow.error": "Could not follow. Please try again.",
    
    // Hero Section
    "hero.title": "Vote for the Best Player",
    "hero.subtitle": "Join thousands of fans rating players in every match",
    "hero.voteFor": "Vote & Predict",
    "hero.bestPlayers": "Football Matches",
    "hero.description": "Join thousands of fans rating players in every match",
    "hero.top3": "Vote for Best",
    "hero.voteForFavorites": "Rate top players",
    "hero.realtimeRankings": "Live rankings",
    "hero.global": "Match Predictions",
    "hero.globalCommunity": "Predict & compete",
    "hero.top3Title": "Top 3 Players",
    "hero.top3Desc": "See who's leading the rankings",
    "hero.liveTitle": "Live Matches",
    "hero.liveDesc": "Vote in real-time during matches",
    "hero.globalTitle": "Global Rankings",
    "hero.globalDesc": "Compare players worldwide",
    
    // Tabs
    "tabs.all": "All",
    "tabs.upcoming": "Upcoming",
    "tabs.live": "Live",
    "tabs.finished": "Finished",
    
    // Filters
    "filter.all": "All",
    "filter.live": "Live",
    "filter.upcoming": "Upcoming",
    "filter.completed": "Completed",
    
    // Match Groups
    "group.liveMatches": "Live Matches",
    "group.upcoming": "Upcoming",
    "group.finished": "Finished Matches",
    "match.upcomingMatches": "Upcoming Matches",
    "match.liveMatches": "Live Matches",
    "match.completedMatches": "Completed Matches",
    "match.finishedMatches": "Finished Matches",
    
    // Partners
    "partners.title": "Our Partners",
    
    // Share
    "share.title": "Share Match",
    "share.failed": "Share failed",
    "share.copyLink": "Copy the link manually to share.",
    "share.copied": "Link copied!",
    "share.pasteInstagram": "Paste the link on Instagram to share.",
    "share.copyFailed": "Copy failed",
    "share.tryAgain": "Please try again.",
    
    // Footer
    "footer.about": "About Us",
    "footer.contact": "Contact",
    "footer.privacy": "Privacy",
    "footer.terms": "Terms",
    "footer.downloadApp": "Download the Official FanVote App",
    "footer.addMatch": "Add Match",
    "footer.partners": "Partners",
    "footer.copyright": "© 2024-2025 FanVote. All rights reserved.",
    "footer.followUs": "Follow us",
    "footer.home": "Home",
    
    // Access & Roles
    "access.manageAccess": "Manage Access",
    "access.close": "Close",
    "access.currentRoles": "Current Roles",
    "access.inviteTeamB": "Invite Team B Editor",
    "access.inviteTeamBDesc": "Team B Editors can only edit their own lineup and substitutes.",
    "access.createInvite": "Create Invite Link",
    "access.activeInvites": "Active Invites",
    "access.noInvites": "No active invites",
    "access.inviteCreated": "Invite Created!",
    "access.inviteCreatedDesc": "Share this link with Team B. Valid for 48 hours.",
    "access.copyLink": "Copy Link",
    "access.linkCopied": "Link copied!",
    "access.revoke": "Revoke",
    "access.inviteRevoked": "Invite revoked",
    "access.inviteRevokedDesc": "The invite link has been deactivated.",
    "access.acceptInvite": "Accept Invite",
    "access.acceptingInvite": "Accepting invite...",
    "access.inviteAccepted": "Success!",
    "access.inviteAcceptedDesc": "You now have editor access to this match.",
    "access.inviteInvalid": "Invalid or expired invite",
    "access.inviteInvalidDesc": "This invite link is not valid.",
    "access.role.moderator": "Moderator",
    "access.role.team_a_editor": "Team A Editor",
    "access.role.team_b_editor": "Team B Editor",
    "access.expires": "Expires",
    "access.createdBy": "Created by",
    "access.loading": "Loading access information...",

    // Permissions
    "permissions.lineupLocked": "Lineup is locked. Only moderators can make changes within 10 minutes of kick-off.",
    "permissions.noEditPermission": "You do not have permission to edit this match.",

    // Progress
    "progress.title": "Your Progress",
    "progress.predictions": "Predictions",
    "progress.votes": "Votes",

    // Predictions
    "predictions.halftimeScore": "Halftime Score",
    "predictions.finalScore": "Final Score",
    "predictions.firstGoalMinute": "First Goal Minute",
    "predictions.firstGoalScorer": "First Goal Scorer",

    // Vote types
    "vote.playerVote": "Player Vote",
    "vote.goalVote": "Goal of the Match",
  },
  nl: {
    // Navigation
    "nav.home": "Home",
    "nav.matches": "Wedstrijden",
    "nav.blog": "Blog",
    "nav.backToMatches": "Terug naar Wedstrijden",
    
    // Common
    "common.loading": "Laden...",
    "common.search": "Zoeken...",
    "common.share": "Delen",
    "common.follow": "Volgen",
    "common.following": "Volgend",
    "common.cancel": "Annuleren",
    "common.save": "Opslaan",
    "common.delete": "Verwijderen",
    "common.edit": "Bewerken",
    "common.add": "Toevoegen",
    "common.backToMatches": "Terug naar Wedstrijden",
    "common.backToHome": "Terug naar Home",
    "common.redirecting": "Doorverwijzen",
    "common.error": "Fout",
    
    // Auth
    "auth.login": "Inloggen",
    "auth.logout": "Uitloggen",
    "auth.loginRequired": "Inloggen vereist",
    "auth.loginRequiredDesc": "Je moet ingelogd zijn voor deze actie.",
    "auth.register": "Registreren",
    "auth.noAccount": "Nog geen account?",
    "auth.haveAccount": "Al een account?",
    "auth.createAccount": "Account Aanmaken",
    "auth.loginTitle": "Inloggen bij FanVote",
    "auth.loginDescription": "Voer je e-mail en wachtwoord in om toegang te krijgen tot je account",
    "auth.registerDescription": "Voer je gegevens in om je account aan te maken",
    "auth.firstName": "Voornaam",
    "auth.lastName": "Achternaam",
    "auth.email": "E-mail",
    "auth.password": "Wachtwoord",
    "auth.passwordRequirements": "Wachtwoord moet hoofdletter, kleine letter en cijfer bevatten",
    "auth.registerSuccess": "Registratie geslaagd",
    "auth.welcomeMessage": "Welkom bij FanVote!",
    "auth.registerFailed": "Registratie mislukt",
    "auth.emailTaken": "E-mail is al geregistreerd",
    "auth.loginSuccess": "Inloggen geslaagd",
    "auth.welcomeBack": "Welkom terug!",
    "auth.loginFailed": "Inloggen mislukt",
    "auth.invalidCredentials": "Ongeldig e-mail of wachtwoord",
    "auth.logoutSuccess": "Uitgelogd",
    "auth.goodbye": "Tot ziens!",
    "auth.logoutFailed": "Uitloggen mislukt",
    "auth.tryAgain": "Probeer het opnieuw",
    
    // Match Status
    "status.upcoming": "BINNENKORT",
    "status.live": "LIVE",
    "status.completed": "AFGELOPEN",
    "status.finished": "AFGELOPEN",
    
    // Match Card
    "match.voteNow": "Ga Naar Wedstrijd",
    "match.viewWinner": "Bekijk Winnaar",
    "match.rankings": "Rankings",
    "match.openMatch": "Open Wedstrijd",
    "match.currentTop3": "Huidige Top 3",
    "match.points": "ptn",
    "match.notFound": "Wedstrijd niet gevonden",
    "match.searchPlaceholder": "Zoek wedstrijden...",
    "match.addMatch": "Wedstrijd Toevoegen",
    "match.editMatch": "Wedstrijd Bewerken",
    "match.updateMatch": "Wedstrijd Bijwerken",
    "match.updated": "Wedstrijd bijgewerkt!",
    "match.updatedDesc": "De wedstrijd is succesvol bijgewerkt.",
    "match.updateError": "Kon wedstrijd niet bijwerken.",
    "match.deleteMatch": "Wedstrijd Verwijderen",
    "match.deleteConfirm": "Weet je zeker dat je deze wedstrijd wilt verwijderen?",
    "match.deleteConfirmDesc": "Deze actie kan niet ongedaan worden gemaakt. Dit zal de wedstrijd en alle gerelateerde gegevens permanent verwijderen.",
    "match.deleted": "Wedstrijd verwijderd!",
    "match.deletedDesc": "De wedstrijd is succesvol verwijderd.",
    "match.deleteError": "Kon wedstrijd niet verwijderen.",
    "match.addPlayer": "Speler Toevoegen",
    "match.addSponsor": "Sponsor Toevoegen",
    "match.details": "Wedstrijd Details",
    "match.homeTeam": "Thuisploeg",
    "match.awayTeam": "Uitploeg",
    "match.date": "Datum",
    "match.time": "Tijd",
    "match.venue": "Locatie",
    "match.sponsors": "Sponsors",
    
    // Timeline
    "timeline.title": "Wedstrijd Timeline",
    "timeline.addEvent": "Gebeurtenis Toevoegen",
    "timeline.eventAdded": "Gebeurtenis toegevoegd!",
    "timeline.eventAddedDesc": "De timeline gebeurtenis is toegevoegd.",
    "timeline.eventDeleted": "Gebeurtenis verwijderd!",
    "timeline.eventDeletedDesc": "De timeline gebeurtenis is verwijderd.",
    "timeline.eventError": "Kon gebeurtenis niet toevoegen. Probeer het opnieuw.",
    "timeline.deleteConfirm": "Weet je zeker dat je deze gebeurtenis wilt verwijderen?",
    "timeline.noEvents": "Nog geen timeline gebeurtenissen",
    "timeline.start_first_half": "Start Wedstrijd",
    "timeline.end_first_half": "Einde 1e Helft",
    "timeline.halftime": "Rust",
    "timeline.start_second_half": "Start 2e Helft",
    "timeline.end_match": "Einde Wedstrijd",
    "timeline.goal": "Doelpunt",
    "timeline.substitution": "Wissel",
    "timeline.minute": "Minuut",
    "timeline.team": "Team",
    "timeline.playerName": "Speler Naam",
    "timeline.playerIn": "Speler Erin",
    "timeline.playerOut": "Speler Eruit",
    "timeline.eventType": "Gebeurtenis Type",
    "timeline.home": "Thuis",
    "timeline.away": "Uit",
    "timeline.selectTeamFirst": "Selecteer eerst een team",
    "timeline.noPlayers": "Geen spelers beschikbaar",
    "timeline.assist": "Assist",
    "timeline.optional": "optioneel",
    "timeline.noAssist": "Geen assist",
    
    // How it Works
    "howItWorks.title": "Hoe het Werkt",
    "howItWorks.subtitle": "Aan de slag in drie simpele stappen",
    "howItWorks.step1Title": "Wedstrijd Toevoegen",
    "howItWorks.step1Desc": "Maak een wedstrijd door teams, spelers, datum, tijd en locatie toe te voegen. Zet je wedstrijd op in minuten.",
    "howItWorks.step2Title": "Wedstrijd Delen",
    "howItWorks.step2Desc": "Deel de wedstrijd met fans, vrienden en familie. Krijg iedereen betrokken en klaar om te stemmen.",
    "howItWorks.step3Title": "Stem!",
    "howItWorks.step3Desc": "Laat fans stemmen op de beste spelers. Rankings worden real-time bijgewerkt wanneer stemmen binnenkomen.",
    
    // Match Detail
    "match.teams": "Teams & Spelers",
    "match.teamsPlayers": "Teams & Spelers",
    "match.players": "spelers",
    "match.comments": "Reacties",
    "match.noVotes": "Nog geen stemmen voor deze wedstrijd",
    "match.position": "Positie",
    "match.number": "Nummer",
    "match.jerseyNumber": "Rugnr.",
    "match.minutesPlayed": "Minuten Gespeeld",
    "match.finalScore": "Eindstand",
    "match.fullTime": "Afgelopen",
    "match.minute": "min",
    "match.newMatch": "Nieuwe Wedstrijd Toevoegen",
    "match.teamName": "Team Naam",
    "match.teamNamePlaceholder": "Bijv. Ajax, Feyenoord",
    "match.awayTeamPlaceholder": "Bijv. PSV, AZ",
    "match.ageCategory": "Leeftijdscategorie",
    "match.teamNumber": "Team Nummer",
    "match.uploadLogo": "Upload Logo",
    "match.example": "Voorbeeld",
    "match.locationPlaceholder": "Voer de locatienaam of adres in",
    "match.nextPlayers": "Volgende: Spelers Toevoegen",
    "match.oneByOne": "Eén voor één",
    "match.bulkAdd": "Bulk toevoegen",
    "match.playersOneName": "Spelers (één naam per regel)",
    "match.playersPlaceholder": "Plak alle spelersnamen (één per regel). Posities kun je later invullen.",
    "match.jerseyNo": "Rugnr.",
    "match.positionOptional": "Positie (optioneel)",
    "match.addPlayerButton": "Speler Toevoegen",
    "match.addMorePlayers": "Meer Spelers Toevoegen",
    "match.updateMatchButton": "Wedstrijd Bijwerken",
    "match.sponsorName": "Sponsor Naam",
    "match.sponsorNamePlaceholder": "Naam sponsor",
    "match.logoUrl": "Logo URL (optioneel)",
    "match.createMatch": "Wedstrijd Aanmaken",
    "match.back": "Terug",
    "match.nextSponsors": "Volgende: Sponsoren Toevoegen",
    "match.fullRankings": "Volledige Rankings",
    "match.noMatches": "Geen wedstrijden gevonden",
    "match.noMatchesFilter": "Geen wedstrijden gevonden voor dit filter",
    "match.goals": "Doelpunten",
    "match.starting": "Basisspeler",
    "match.substitute": "Wissel",
    
    // Player
    "player.players": "Spelers",
    "player.name": "Naam",
    "player.number": "Nr.",
    "player.position": "Positie",
    "player.addPlayer": "Speler Toevoegen",
    "player.starting": "Basisspeler",
    "player.substitute": "Wissel",
    "player.positionNotSet": "Positie niet ingevuld",
    
    // Sponsor
    "sponsor.sponsors": "Sponsors",
    "sponsor.name": "Naam",
    "sponsor.logoUrl": "Logo URL",
    "sponsor.addSponsor": "Sponsor Toevoegen",
    
    // Voting
    "vote.title": "Stem op de Beste Spelers",
    "vote.selectBest": "Selecteer Beste Speler",
    "vote.selectSecond": "Selecteer Tweede Beste",
    "vote.selectThird": "Selecteer Derde Beste",
    "vote.submitVote": "Stem Bevestigen",
    "vote.votingNotStarted": "Stemmen Nog Niet Gestart",
    "vote.votingNotStartedDesc": "Stemmen is nog niet begonnen voor deze wedstrijd.",
    "vote.votingClosed": "Stemmen Gesloten",
    "vote.votingClosedDesc": "Stemmen is gesloten voor deze wedstrijd.",
    "vote.success": "Stem gelukt!",
    "vote.successDesc": "Je stem is opgeslagen.",
    "vote.error": "Stemmen mislukt",
    "vote.alreadyVoted": "Al gestemd",
    "vote.alreadyVotedDesc": "Je hebt al gestemd voor deze wedstrijd.",
    
    // Reactions
    "reaction.like": "Leuk",
    "reaction.love": "Geweldig",
    "reaction.fire": "Vuur",
    "reaction.top": "Top",
    "reaction.added": "Reactie toegevoegd!",
    "reaction.removed": "Reactie verwijderd",
    "reaction.error": "Kon reactie niet toevoegen. Probeer het opnieuw.",
    
    // Comments
    "comment.addComment": "Plaats reactie",
    "comment.writeComment": "Schrijf een reactie...",
    "comment.added": "Reactie toegevoegd!",
    "comment.addedDesc": "Je reactie is succesvol geplaatst.",
    "comment.updated": "Reactie bijgewerkt!",
    "comment.updatedDesc": "Je reactie is bijgewerkt.",
    "comment.deleted": "Reactie verwijderd!",
    "comment.deletedDesc": "Je reactie is verwijderd.",
    "comment.error": "Fout",
    "comment.deleteError": "Kon reactie niet verwijderen. Probeer het opnieuw.",
    "comment.updateError": "Kon reactie niet bijwerken. Probeer het opnieuw.",
    "comment.deleteConfirm": "Weet je zeker dat je deze reactie wilt verwijderen?",
    "comment.like": "Vind ik leuk",
    "comment.liked": "Vind ik leuk",
    
    // Follow
    "follow.success": "Gevolgd!",
    "follow.successDesc": "Je volgt nu deze wedstrijd.",
    "follow.unfollowSuccess": "Ontvolgd",
    "follow.unfollowDesc": "Je volgt deze wedstrijd niet meer.",
    "follow.error": "Kon niet volgen. Probeer het opnieuw.",
    
    // Hero Section
    "hero.title": "Stem op de Beste Speler",
    "hero.subtitle": "Sluit je aan bij duizenden fans die spelers beoordelen in elke wedstrijd",
    "hero.voteFor": "Stem & Voorspel",
    "hero.bestPlayers": "Voetbalwedstrijden",
    "hero.description": "Sluit je aan bij duizenden fans die spelers beoordelen in elke wedstrijd",
    "hero.top3": "Stem op de Beste",
    "hero.voteForFavorites": "Beoordeel topspelers",
    "hero.realtimeRankings": "Live rankings",
    "hero.global": "Wedstrijd Voorspellingen",
    "hero.globalCommunity": "Voorspel & concurreer",
    "hero.top3Title": "Top 3 Spelers",
    "hero.top3Desc": "Zie wie de rankings leidt",
    "hero.liveTitle": "Live Wedstrijden",
    "hero.liveDesc": "Stem real-time tijdens wedstrijden",
    "hero.globalTitle": "Wereldwijde Rankings",
    "hero.globalDesc": "Vergelijk spelers wereldwijd",
    
    // Tabs
    "tabs.all": "Alle",
    "tabs.upcoming": "Binnenkort",
    "tabs.live": "Live",
    "tabs.finished": "Afgelopen",
    
    // Filters
    "filter.all": "Alle",
    "filter.live": "Live",
    "filter.upcoming": "Binnenkort",
    "filter.completed": "Afgelopen",
    
    // Match Groups
    "group.liveMatches": "Live Wedstrijden",
    "group.upcoming": "Binnenkort",
    "group.finished": "Afgelopen Wedstrijden",
    "match.upcomingMatches": "Aankomende Wedstrijden",
    "match.liveMatches": "Live Wedstrijden",
    "match.completedMatches": "Afgelopen Wedstrijden",
    "match.finishedMatches": "Afgelopen Wedstrijden",
    
    // Partners
    "partners.title": "Onze Partners",
    
    // Share
    "share.title": "Deel Wedstrijd",
    "share.failed": "Delen mislukt",
    "share.copyLink": "Kopieer de link handmatig om te delen.",
    "share.copied": "Link gekopieerd!",
    "share.pasteInstagram": "Plak de link in Instagram om te delen.",
    "share.copyFailed": "Kopiëren mislukt",
    "share.tryAgain": "Probeer het opnieuw.",
    
    // Footer
    "footer.about": "Over Ons",
    "footer.contact": "Contact",
    "footer.privacy": "Privacy",
    "footer.terms": "Voorwaarden",
    "footer.downloadApp": "Download de Officiële FanVote App",
    "footer.addMatch": "Wedstrijd Toevoegen",
    "footer.partners": "Partners",
    "footer.copyright": "© 2024-2025 FanVote. Alle rechten voorbehouden.",
    "footer.followUs": "Volg ons",
    "footer.home": "Home",
    
    // Access & Roles
    "access.manageAccess": "Toegang Beheren",
    "access.close": "Sluiten",
    "access.currentRoles": "Huidige Rollen",
    "access.inviteTeamB": "Team B Editor Uitnodigen",
    "access.inviteTeamBDesc": "Team B Editors kunnen alleen hun eigen opstelling en wissels bewerken.",
    "access.createInvite": "Uitnodigingslink Maken",
    "access.activeInvites": "Actieve Uitnodigingen",
    "access.noInvites": "Geen actieve uitnodigingen",
    "access.inviteCreated": "Uitnodiging Gemaakt!",
    "access.inviteCreatedDesc": "Deel deze link met Team B. Geldig voor 48 uur.",
    "access.copyLink": "Link Kopiëren",
    "access.linkCopied": "Link gekopieerd!",
    "access.revoke": "Intrekken",
    "access.inviteRevoked": "Uitnodiging ingetrokken",
    "access.inviteRevokedDesc": "De uitnodigingslink is gedeactiveerd.",
    "access.acceptInvite": "Uitnodiging Accepteren",
    "access.acceptingInvite": "Uitnodiging accepteren...",
    "access.inviteAccepted": "Succes!",
    "access.inviteAcceptedDesc": "Je hebt nu toegang tot deze wedstrijd.",
    "access.inviteInvalid": "Ongeldige of verlopen uitnodiging",
    "access.inviteInvalidDesc": "Deze uitnodigingslink is niet geldig.",
    "access.role.moderator": "Moderator",
    "access.role.team_a_editor": "Team A Editor",
    "access.role.team_b_editor": "Team B Editor",
    "access.expires": "Verloopt",
    "access.createdBy": "Gemaakt door",
    "access.loading": "Toegangsinformatie laden...",

    // Permissions
    "permissions.lineupLocked": "Lineup is vergrendeld. Alleen moderators kunnen wijzigingen maken binnen 10 minuten voor aftrap.",
    "permissions.noEditPermission": "Je hebt geen toestemming om deze wedstrijd te bewerken.",

    // Progress
    "progress.title": "Jouw Voortgang",
    "progress.predictions": "Voorspellingen",
    "progress.votes": "Stemmen",

    // Predictions
    "predictions.halftimeScore": "Ruststand",
    "predictions.finalScore": "Eindstand",
    "predictions.firstGoalMinute": "Eerste Doelpunt Minuut",
    "predictions.firstGoalScorer": "Eerste Doelpuntenmaker",

    // Vote types
    "vote.playerVote": "Speler Stem",
    "vote.goalVote": "Doelpunt van de Wedstrijd",
  },
};

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguageState] = useState<Language>(() => {
    const saved = localStorage.getItem("language");
    return (saved as Language) || "en";
  });

  useEffect(() => {
    localStorage.setItem("language", language);
  }, [language]);

  const setLanguage = (lang: Language) => {
    setLanguageState(lang);
  };

  const t = (key: string): string => {
    return translations[language][key as keyof typeof translations.en] || key;
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (context === undefined) {
    throw new Error("useLanguage must be used within a LanguageProvider");
  }
  return context;
}
