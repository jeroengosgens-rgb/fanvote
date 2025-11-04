import { storage } from './storage';
import type { Match, MatchRole } from '@shared/schema';

export async function getUserRoles(userId: string, matchId: string): Promise<string[]> {
  const roles = await storage.getMatchRolesByUser(userId, matchId);
  return roles.map(r => r.role);
}

export async function hasRole(userId: string, matchId: string, role: string): Promise<boolean> {
  const roles = await getUserRoles(userId, matchId);
  return roles.includes(role);
}

export async function isModerator(userId: string, matchId: string): Promise<boolean> {
  return await hasRole(userId, matchId, 'moderator');
}

export async function isTeamAEditor(userId: string, matchId: string): Promise<boolean> {
  return await hasRole(userId, matchId, 'team_a_editor');
}

export async function isTeamBEditor(userId: string, matchId: string): Promise<boolean> {
  return await hasRole(userId, matchId, 'team_b_editor');
}

export async function canEditLineup(userId: string, matchId: string, team?: 'A' | 'B'): Promise<boolean> {
  const roles = await getUserRoles(userId, matchId);
  
  if (roles.includes('moderator')) {
    return true;
  }
  
  if (team === 'A' && roles.includes('team_a_editor')) {
    return true;
  }
  
  if (team === 'B' && roles.includes('team_b_editor')) {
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
  
  return {
    roles,
    isModerator: roles.includes('moderator'),
    isTeamAEditor: roles.includes('team_a_editor'),
    isTeamBEditor: roles.includes('team_b_editor'),
    canEditTeamA: roles.includes('moderator') || roles.includes('team_a_editor'),
    canEditTeamB: roles.includes('moderator') || roles.includes('team_b_editor'),
    canManageTimeline: roles.includes('moderator'),
    canManageInvites: roles.includes('moderator'),
    canDeleteMatch: roles.includes('moderator'),
    canEditMatchDetails: roles.includes('moderator'),
    canLockLineup: roles.includes('moderator'),
  };
}
