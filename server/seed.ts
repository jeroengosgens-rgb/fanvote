import { storage } from "./storage";

export async function seedMockData() {
  // Check if data already exists
  const existingMatches = await storage.getAllMatches();
  const existingPartners = await storage.getAllPartners();
  
  if (existingMatches.length > 0) {
    console.log("Mock data already seeded");
    // Seed partners if they don't exist yet
    if (existingPartners.length === 0) {
      await seedPartners();
    }
    return;
  }

  console.log("Seeding mock data...");
  
  // Seed partners first
  await seedPartners();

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

async function seedPartners() {
  console.log("Seeding partners...");
  
  // Create global partners with Brandfetch Logo API (free, no auth required)
  const partners = [
    { name: "Adidas", logo: "https://logo.brandfetch.com/adidas.com", link: "https://adidas.com", displayOrder: 1 },
    { name: "Nike", logo: "https://logo.brandfetch.com/nike.com", link: "https://nike.com", displayOrder: 2 },
    { name: "Puma", logo: "https://logo.brandfetch.com/puma.com", link: "https://puma.com", displayOrder: 3 },
    { name: "Coca-Cola", logo: "https://logo.brandfetch.com/coca-cola.com", link: "https://coca-cola.com", displayOrder: 4 },
    { name: "Heineken", logo: "https://logo.brandfetch.com/heineken.com", link: "https://heineken.com", displayOrder: 5 },
    { name: "Emirates", logo: "https://logo.brandfetch.com/emirates.com", link: "https://emirates.com", displayOrder: 6 },
    { name: "Mastercard", logo: "https://logo.brandfetch.com/mastercard.com", link: "https://mastercard.com", displayOrder: 7 },
    { name: "Visa", logo: "https://logo.brandfetch.com/visa.com", link: "https://visa.com", displayOrder: 8 },
    { name: "McDonald's", logo: "https://logo.brandfetch.com/mcdonalds.com", link: "https://mcdonalds.com", displayOrder: 9 },
    { name: "Pepsi", logo: "https://logo.brandfetch.com/pepsi.com", link: "https://pepsi.com", displayOrder: 10 },
    { name: "Sony", logo: "https://logo.brandfetch.com/sony.com", link: "https://sony.com", displayOrder: 11 },
    { name: "Samsung", logo: "https://logo.brandfetch.com/samsung.com", link: "https://samsung.com", displayOrder: 12 },
    { name: "DHL", logo: "https://logo.brandfetch.com/dhl.com", link: "https://dhl.com", displayOrder: 13 },
    { name: "FedEx", logo: "https://logo.brandfetch.com/fedex.com", link: "https://fedex.com", displayOrder: 14 },
    { name: "Microsoft", logo: "https://logo.brandfetch.com/microsoft.com", link: "https://microsoft.com", displayOrder: 15 },
  ];

  for (const partner of partners) {
    await storage.createPartner(partner);
  }
  
  console.log("Partners seeded successfully!");
}
