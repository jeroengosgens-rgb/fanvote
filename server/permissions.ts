import { storage } from './storage';
import type { Match, MatchRole } from '@shared/schema';

const LINEUP_LOCK_MINUTES = 10;

export function isLineupLocked(match: Match): boolean {
  if (!match.matchDateTime) {
    return false;
  }
  
  const now = new Date();
  const kickoffTime = new Date(match.matchDateTime);
  const lockTime = new Date(kickoffTime.getTime() - LINEUP_LOCK_MINUTES * 60 * 1000);
  
  return now >= lockTime;
}

export async function getUserRoles(userId: string, matchId: string): Promise<string[]> {
  const roles = await storage.getMatchRolesByUser(userId, matchId);
  return roles.map(r => r.role);
}

export async function hasRole(userId: string, matchId: string, role: string): Promise<boolean> {
  const roles = await getUserRoles(userId, matchId);
  return roles.includes(role);
}

export async function isModerator(userId: string, matchId: string): Promise<boolean> {
  return await hasRole(userId, matchId, 'matchModerator');
}

export async function isTeamAEditor(userId: string, matchId: string): Promise<boolean> {
  return await hasRole(userId, matchId, 'teamAEditor');
}

export async function isTeamBEditor(userId: string, matchId: string): Promise<boolean> {
  return await hasRole(userId, matchId, 'teamBEditor');
}

export async function canEditLineup(userId: string, matchId: string, team?: 'A' | 'B'): Promise<boolean> {
  const roles = await getUserRoles(userId, matchId);
  
  // Moderators can always edit, even when locked
  if (roles.includes('matchModerator')) {
    return true;
  }
  
  // Check if lineup is locked for non-moderators
  const match = await storage.getMatch(matchId);
  if (match && isLineupLocked(match)) {
    return false;
  }
  
  if (team === 'A' && roles.includes('teamAEditor')) {
    return true;
  }
  
  if (team === 'B' && roles.includes('teamBEditor')) {
    return true;
  }
  
  return false;
}

export async function canManageTimeline(userId: string, matchId: string): Promise<boolean> {
  return await isModerator(userId, matchId);
}

export async function canManageInvites(userId: string, matchId: string): Promise<boolean> {
  return await isModerator(userId, matchId);
}

export async function canDeleteMatch(userId: string, matchId: string): Promise<boolean> {
  return await isModerator(userId, matchId);
}

export async function canEditMatchDetails(userId: string, matchId: string): Promise<boolean> {
  return await isModerator(userId, matchId);
}

export async function canLockLineup(userId: string, matchId: string): Promise<boolean> {
  return await isModerator(userId, matchId);
}

export async function getMatchWithRoles(matchId: string): Promise<{ match: Match | undefined, roles: MatchRole[] }> {
  const match = await storage.getMatch(matchId);
  const roles = match ? await storage.getMatchRolesByMatch(matchId) : [];
  return { match, roles };
}

export async function getUserPermissions(userId: string, matchId: string) {
  const roles = await getUserRoles(userId, matchId);
  const match = await storage.getMatch(matchId);
  const lineupLocked = match ? isLineupLocked(match) : false;
  const isMod = roles.includes('matchModerator');
  
  return {
    roles,
    isModerator: isMod,
    isTeamAEditor: roles.includes('teamAEditor'),
    isTeamBEditor: roles.includes('teamBEditor'),
    lineupLocked,
    canEditTeamA: isMod || (!lineupLocked && roles.includes('teamAEditor')),
    canEditTeamB: isMod || (!lineupLocked && roles.includes('teamBEditor')),
    canManageTimeline: isMod,
    canManageInvites: isMod,
    canDeleteMatch: isMod,
    canEditMatchDetails: isMod,
    canLockLineup: isMod,
  };
}
