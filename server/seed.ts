import { storage } from "./storage";

export async function seedMockData() {
  // DISABLED: Auto-seeding turned off to allow fresh start
  // Only seed if explicitly enabled via environment variable
  if (process.env.ENABLE_MOCK_DATA !== 'true') {
    console.log("Mock data seeding disabled - database ready for production use");
    return;
  }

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
    gender: "male",
  });

  const match2 = await storage.createMatch({
    homeTeam: "Green Eagles Senioren-1",
    awayTeam: "Orange Lions Senioren-1",
    date: "14 December 2024 - 20:30",
    venue: "City Arena",
    status: "live",
    gender: "female",
  });

  const match3 = await storage.createMatch({
    homeTeam: "Red Dragons U19-1",
    awayTeam: "Green Eagles Senioren-1",
    date: "10 December 2024 - 18:00",
    venue: "Central Stadium",
    status: "completed",
    gender: "male",
  });

  const match4 = await storage.createMatch({
    homeTeam: "Yellow Panthers U19-1",
    awayTeam: "Blue Tigers U19-1",
    date: "16 December 2024 - 18:30",
    venue: "Riverside Stadium",
    status: "upcoming",
    gender: "male",
  });

  const match5 = await storage.createMatch({
    homeTeam: "Orange Lions Senioren-1",
    awayTeam: "Red Dragons U19-1",
    date: "17 December 2024 - 20:00",
    venue: "Olympic Arena",
    status: "upcoming",
    gender: "male",
  });

  const match6 = await storage.createMatch({
    homeTeam: "Blue Tigers U19-1",
    awayTeam: "Green Eagles Senioren-1",
    date: "13 December 2024 - 19:30",
    venue: "City Arena",
    status: "live",
    gender: "male",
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

  // Create players for match 4
  await storage.createPlayer({
    matchId: match4.id,
    name: "Marco van der Berg",
    position: "Aanvaller",
    team: "home",
  });
  await storage.createPlayer({
    matchId: match4.id,
    name: "Stefan de Vries",
    position: "Middenvelder",
    team: "home",
  });
  await storage.createPlayer({
    matchId: match4.id,
    name: "Lars Jansen",
    position: "Verdediger",
    team: "away",
  });

  // Create players for match 5
  await storage.createPlayer({
    matchId: match5.id,
    name: "Kevin Bakker",
    position: "Aanvaller",
    team: "home",
  });
  await storage.createPlayer({
    matchId: match5.id,
    name: "Tim Visser",
    position: "Middenvelder",
    team: "away",
  });
  await storage.createPlayer({
    matchId: match5.id,
    name: "Ruud Peters",
    position: "Verdediger",
    team: "home",
  });

  // Create players for match 6
  const p7 = await storage.createPlayer({
    matchId: match6.id,
    name: "Dennis Mulder",
    position: "Aanvaller",
    team: "home",
  });
  const p8 = await storage.createPlayer({
    matchId: match6.id,
    name: "Frank de Jong",
    position: "Middenvelder",
    team: "away",
  });
  const p9 = await storage.createPlayer({
    matchId: match6.id,
    name: "Erik Smit",
    position: "Verdediger",
    team: "home",
  });

  // Create some mock votes for match 6 (live)
  for (let i = 0; i < 12; i++) {
    await storage.createVote({
      matchId: match6.id,
      sessionId: `mock-session-6-${i}`,
      bestPlayerId: p7.id,
      secondBestPlayerId: p8.id,
      thirdBestPlayerId: p9.id,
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
  
  // Create global partners with stock logo images (8 partners: 2 rows of 4)
  const partners = [
    { name: "Adidas", logo: "/attached_assets/stock_images/adidas_three_stripes_0540b3fb.jpg", link: "https://adidas.com", displayOrder: 1 },
    { name: "Nike", logo: "/attached_assets/stock_images/nike_swoosh_logo_ico_c117e747.jpg", link: "https://nike.com", displayOrder: 2 },
    { name: "Puma", logo: "/attached_assets/stock_images/puma_cat_logo_icon_b_5d96c104.jpg", link: "https://puma.com", displayOrder: 3 },
    { name: "Coca-Cola", logo: "/attached_assets/stock_images/coca_cola_logo_scrip_16219a63.jpg", link: "https://coca-cola.com", displayOrder: 4 },
    { name: "Heineken", logo: "/attached_assets/stock_images/heineken_beer_logo_g_a526cbea.jpg", link: "https://heineken.com", displayOrder: 5 },
    { name: "Emirates", logo: "/attached_assets/stock_images/emirates_airline_log_d3ef540d.jpg", link: "https://emirates.com", displayOrder: 6 },
    { name: "Mastercard", logo: "/attached_assets/stock_images/mastercard_logo_circ_8fe1abb5.jpg", link: "https://mastercard.com", displayOrder: 7 },
    { name: "Visa", logo: "/attached_assets/stock_images/visa_payment_card_lo_c0e33ece.jpg", link: "https://visa.com", displayOrder: 8 },
  ];

  for (const partner of partners) {
    await storage.createPartner(partner);
  }
  
  console.log("Partners seeded successfully!");
}
