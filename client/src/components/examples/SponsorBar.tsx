import SponsorBar from "../SponsorBar";
import techSponsor from "@assets/generated_images/Tech_sponsor_logo_45c3e6d4.png";
import sportsSponsor from "@assets/generated_images/Sports_brand_logo_159a3076.png";

export default function SponsorBarExample() {
  const mockSponsors = [
    {
      id: "1",
      matchId: "match-1",
      name: "TechCorp",
      logo: techSponsor,
      link: "https://example.com",
    },
    {
      id: "2",
      matchId: "match-1",
      name: "SportsGear",
      logo: sportsSponsor,
      link: "https://example.com",
    },
    {
      id: "3",
      matchId: "match-1",
      name: "TechCorp",
      logo: techSponsor,
      link: null,
    },
  ];

  return <SponsorBar sponsors={mockSponsors} />;
}
