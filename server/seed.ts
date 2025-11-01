import { storage } from "./storage";

export async function seedMockData() {
  // Check if data already exists
  const existingMatches = await storage.getAllMatches();
  if (existingMatches.length > 0) {
    console.log("Mock data already seeded");
    return;
  }

  console.log("Seeding mock data...");

  // Create mock matches
  const match1 = await storage.createMatch({
    homeTeam: "Blue Tigers U19-1",
    awayTeam: "Red Dragons U19-1",
    date: "15 December 2024 - 19:00",
    venue: "National Stadium",
    status: "upcoming",
  });

  const match2 = await storage.createMatch({
    homeTeam: "Green Eagles Senioren-1",
    awayTeam: "Orange Lions Senioren-1",
    date: "14 December 2024 - 20:30",
    venue: "City Arena",
    status: "live",
  });

  const match3 = await storage.createMatch({
    homeTeam: "Red Dragons U19-1",
    awayTeam: "Green Eagles Senioren-1",
    date: "10 December 2024 - 18:00",
    venue: "Central Stadium",
    status: "completed",
  });

  // Create players for match 1
  await storage.createPlayer({
    matchId: match1.id,
    name: "John Smith",
    position: "Aanvaller",
    team: "home",
  });
  await storage.createPlayer({
    matchId: match1.id,
    name: "Mike Johnson",
    position: "Middenvelder",
    team: "home",
  });
  await storage.createPlayer({
    matchId: match1.id,
    name: "David Lee",
    position: "Verdediger",
    team: "home",
  });
  await storage.createPlayer({
    matchId: match1.id,
    name: "Chris Brown",
    position: "Doelman",
    team: "home",
  });
  await storage.createPlayer({
    matchId: match1.id,
    name: "Alex Martinez",
    position: "Aanvaller",
    team: "away",
  });
  await storage.createPlayer({
    matchId: match1.id,
    name: "Carlos Garcia",
    position: "Middenvelder",
    team: "away",
  });
  await storage.createPlayer({
    matchId: match1.id,
    name: "Luis Rodriguez",
    position: "Verdediger",
    team: "away",
  });

  // Create players for match 2
  const p1 = await storage.createPlayer({
    matchId: match2.id,
    name: "Tom Wilson",
    position: "Aanvaller",
    team: "home",
  });
  const p2 = await storage.createPlayer({
    matchId: match2.id,
    name: "Pablo Hernandez",
    position: "Middenvelder",
    team: "away",
  });
  const p3 = await storage.createPlayer({
    matchId: match2.id,
    name: "James Davis",
    position: "Verdediger",
    team: "home",
  });

  // Create players for match 3
  const p4 = await storage.createPlayer({
    matchId: match3.id,
    name: "Diego Lopez",
    position: "Aanvaller",
    team: "home",
  });
  const p5 = await storage.createPlayer({
    matchId: match3.id,
    name: "Roberto Silva",
    position: "Middenvelder",
    team: "away",
  });
  const p6 = await storage.createPlayer({
    matchId: match3.id,
    name: "Andre Costa",
    position: "Verdediger",
    team: "away",
  });

  // Create some mock votes for match 2 (live)
  for (let i = 0; i < 17; i++) {
    await storage.createVote({
      matchId: match2.id,
      sessionId: `mock-session-2-${i}`,
      bestPlayerId: p1.id,
      secondBestPlayerId: p2.id,
      thirdBestPlayerId: p3.id,
    });
  }
  for (let i = 0; i < 14; i++) {
    await storage.createVote({
      matchId: match2.id,
      sessionId: `mock-session-2-alt-${i}`,
      bestPlayerId: p2.id,
      secondBestPlayerId: p1.id,
      thirdBestPlayerId: p3.id,
    });
  }

  // Create mock votes for match 3 (completed)
  for (let i = 0; i < 30; i++) {
    await storage.createVote({
      matchId: match3.id,
      sessionId: `mock-session-3-${i}`,
      bestPlayerId: p4.id,
      secondBestPlayerId: p5.id,
      thirdBestPlayerId: p6.id,
    });
  }
  for (let i = 0; i < 25; i++) {
    await storage.createVote({
      matchId: match3.id,
      sessionId: `mock-session-3-alt-${i}`,
      bestPlayerId: p5.id,
      secondBestPlayerId: p4.id,
      thirdBestPlayerId: p6.id,
    });
  }
  for (let i = 0; i < 21; i++) {
    await storage.createVote({
      matchId: match3.id,
      sessionId: `mock-session-3-alt2-${i}`,
      bestPlayerId: p6.id,
      secondBestPlayerId: p4.id,
      thirdBestPlayerId: p5.id,
    });
  }

  // Create mock sponsor
  await storage.createSponsor({
    matchId: match3.id,
    name: "Salesforce",
    logo: "https://logo.clearbit.com/salesforce.com",
  });

  console.log("Mock data seeded successfully!");
}
