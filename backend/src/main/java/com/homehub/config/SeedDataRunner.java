package com.homehub.config;

import com.homehub.domain.Advisor;
import com.homehub.domain.Property;
import com.homehub.repository.AdvisorRepository;
import com.homehub.repository.PropertyRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.util.List;

@Component
public class SeedDataRunner implements CommandLineRunner {

    private final PropertyRepository propertyRepository;
    private final AdvisorRepository advisorRepository;

    public SeedDataRunner(PropertyRepository propertyRepository, AdvisorRepository advisorRepository) {
        this.propertyRepository = propertyRepository;
        this.advisorRepository = advisorRepository;
    }

    @Override
    public void run(String... args) {
        seedAdvisors();
        seedProperties();
    }

    private void seedAdvisors() {
        if (advisorRepository.count() > 0) {
            return;
        }

        Advisor clare = new Advisor();
        clare.setId("adv-claire");
        clare.setName("Claire Hargrove");
        clare.setTitle("Managing Partner, Private Estates");
        clare.setTerritory("Los Angeles & Miami");
        clare.setExperience("14 Years");
        clare.setTotalSales("$1.8B");
        clare.setImage("/images/AB6AXuBBc5ld1SALgAc70DDngznqYTo8egDQ2jV2NdX3JXv8Ypam8X5Y7aGQozkxyPtGN32zLn5c6sCeSPm1WWV3fp7QzVHmRt4t-73f10dcabf8f.png");
        clare.setBio("Claire represents buyers and sellers of architectural residences and private waterfront estates across Southern California and South Florida, with a focus on off-market placements.");
        clare.setSpecialties(List.of("Architectural Estates", "Waterfront Homes", "Off-Market Placements"));
        clare.setPhone("+1 (310) 555-0192");
        clare.setEmail("c.hargrove@homehub-estates.com");

        Advisor david = new Advisor();
        david.setId("adv-david");
        david.setName("David Keller");
        david.setTitle("Senior Partner, International");
        david.setTerritory("New York, Aspen & Cote d'Azur");
        david.setExperience("18 Years");
        david.setTotalSales("$2.4B");
        david.setImage("/images/AB6AXuCUr9t37eL-9ahFjy_uVGHzCLhKMdEgLC3HhE5lHlMbfz0QcwN1QI9fyZ75SVrIZqgRrr8YzVOIOay-_wEuwGUHFHozbfxw-1072c6d4b254.png");
        david.setBio("David advises families and institutional buyers on Manhattan penthouses, mountain compounds, and coastal villas throughout Europe and North America.");
        david.setSpecialties(List.of("Penthouses", "Alpine Residences", "Cross-Border Sales"));
        david.setPhone("+1 (212) 555-0844");
        david.setEmail("d.keller@homehub-estates.com");

        Advisor nadia = new Advisor();
        nadia.setId("adv-nadia");
        nadia.setName("Nadia Okafor");
        nadia.setTitle("Director, Technical & Sustainability Advisory");
        nadia.setTerritory("San Francisco & Dubai");
        nadia.setExperience("9 Years");
        nadia.setTotalSales("$940M");
        nadia.setImage("");
        nadia.setBio("Nadia leads HomeHub's architectural scan and building-systems review practice, helping clients assess energy performance, structural upgrades, and long-term ownership costs.");
        nadia.setSpecialties(List.of("Building Systems", "Sustainable Estates", "3D Documentation"));
        nadia.setPhone("+1 (415) 555-0371");
        nadia.setEmail("n.okafor@homehub-estates.com");

        advisorRepository.saveAll(List.of(clare, david, nadia));
    }

    private void seedProperties() {
        if (propertyRepository.count() > 0) {
            return;
        }

        propertyRepository.saveAll(List.of(
            buildProperty(
                "prop-bel-air-1240",
                "Bel Air Crest Residence",
                "Cantilevered hillside home with canyon views",
                "8450000",
                "1240 Bel Air Crest Rd, Los Angeles, CA",
                "Los Angeles",
                "Bel Air",
                "Villa",
                6, 8, 9850, "1.4 Acres", 2024, "EXCLUSIVE", true, 4.95,
                "/images/AB6AXuAU4repQ4O1N1iZdx1X9qtNVcnLRm3gB2Udw5Vjjuva3AkFsJzcYoydrRdhj5Vr5IUwUpHVx0YhjemfSsVemq-9_1bciLKU-6f54a8eb5a25.png",
                List.of(
                    "/images/AB6AXuAU4repQ4O1N1iZdx1X9qtNVcnLRm3gB2Udw5Vjjuva3AkFsJzcYoydrRdhj5Vr5IUwUpHVx0YhjemfSsVemq-9_1bciLKU-6f54a8eb5a25.png",
                    "/images/AB6AXuAHFY7sQ67vwIefOsQEZ5ZAbfpEZq2p3HqnIe-sgoIN0l_Q5M6jvCIB1gy7EcUWs_fP5eI2G2qC_cqwOiCW3VmBpLN5_Yhj-692499c9f75f.png",
                    "/images/AB6AXuAMocH4LMHOaABtsXPFSXESM2l_x9HII7zVUhY5z_r3mWMcQtjCwBNOcFxHt0ItjG_hi7z0UYnSgturbl2rJSQ3PqeuxItP-e8e8a341345e.png",
                    "/images/AB6AXuDqqFzu0H7vOOaASMpsjJBST3rze-8WOXBWpFcjrY2rcgZHy3qKor7B5sIIV-PGre8DG1ATfL5YYaU-KlB5ikctwDDXSTz3-57452cc7e249.png"
                ),
                "Set above lower Bel Air, this concrete-and-glass residence opens toward the canyon through 14-foot sliding pocket doors. Interiors pair pale white oak millwork with honed travertine, anchored by a 75-foot lap pool, Poliform kitchen, and subterranean gallery for six vehicles.",
                List.of(
                    "Measured 3D architectural model with HVAC zone logs",
                    "75-foot zero-edge lap pool overlooking Stone Canyon",
                    "Six-car subterranean garage with EV fast chargers",
                    "Dedicated cedar sauna, cold plunge, and screening room"
                ),
                List.of("Infinity Pool", "Smart Home", "Wine Cellar", "Private Spa", "Security Perimeter", "EV Fast Charging"),
                "adv-claire", "A+ (98%)", "14.2 kW", "71 F Balanced", "12 Zones Active",
                34.1139, -118.4586,
                List.of("Bel Air Country Club (8 min)", "Getty Center (12 min)", "UCLA Campus (10 min)", "LAX Airport (28 min)")
            ),
            buildProperty(
                "prop-manhattan-skyline",
                "432 Park Avenue Triplex",
                "Full-floor penthouse with Central Park exposure",
                "18500000",
                "432 Park Avenue, 84th Floor, New York, NY",
                "New York",
                "Manhattan",
                "Penthouse",
                5, 7, 8200, "Triplex Residence", 2023, "NEW", true, 4.98,
                "/images/AB6AXuCdKh6N8bwXjxbHFUTtAElUuasGrq5TeZ7jhWSILD3RX9Pg5aLRlaog2g1MtqlL1zy6NmdCMG-feGoSRrP2JkHYFe0TaxmY-908192084d1e.png",
                List.of(
                    "/images/AB6AXuCdKh6N8bwXjxbHFUTtAElUuasGrq5TeZ7jhWSILD3RX9Pg5aLRlaog2g1MtqlL1zy6NmdCMG-feGoSRrP2JkHYFe0TaxmY-908192084d1e.png",
                    "/images/AB6AXuBWLN7HLO46ZdeV0PNKcKwN_pABeboYEIVPdrWUcsHEOwpUBZ9JQTEVlESyUZy6wOSbw0FaFON9BhY6GkrlCdqxz0JVmVhy-122861957b94.png",
                    "/images/AB6AXuDPrwVerx16tWmCkLZBUCvraNyMOwLwI_uNHFmidBZDtB-slwtnM-D8O2vU-aJ5tkn-R36sVf_pN-PwGLHfko-Gj1WTylNn-f0d07c663ec3.png"
                ),
                "Occupying three upper floors on Park Avenue, this residence captures unobstructed north, west, and south exposures across Central Park and the East River. A keyed elevator opens directly into the gallery and corner living salon.",
                List.of(
                    "Direct elevator landing into double-corner salon",
                    "Primary suite spanning an entire floor with dual dressing rooms",
                    "Temperature-controlled 1,000-bottle cellar",
                    "Full concierge, private dining, and 75-foot indoor lap pool"
                ),
                List.of("Private Elevator", "Smart Home", "Wine Cellar", "Concierge", "Heated Terrace", "Fitness Suite"),
                "adv-david", "A (94%)", "Grid Tied", "69 F Balanced", "8 Zones Active",
                40.7616, -73.9718,
                List.of("Central Park South (4 min walk)", "Lexington Av / 59 St Subway (4 min)", "MoMA (7 min walk)", "LaGuardia Airport (24 min)")
            ),
            buildProperty(
                "prop-miami-waterfront",
                "Venetian Way Bayfront House",
                "Deep-water Biscayne Bay parcel with private dock",
                "14200000",
                "480 Venetian Way, Miami Beach, FL",
                "Miami",
                "Venetian Islands",
                "Waterfront",
                7, 9, 11400, "0.85 Acres", 2025, "WATERFRONT", true, 4.97,
                "/images/AB6AXuCs_XD4-WDHjwH31uLY_EnsFH_mw2y169PxcHM237o3jr_l0s-Eydot_9zV6gc1tRWm6MT0fg0MJa44MTvP65EuSkKrfnRV-cb3d96234443.png",
                List.of(
                    "/images/AB6AXuCs_XD4-WDHjwH31uLY_EnsFH_mw2y169PxcHM237o3jr_l0s-Eydot_9zV6gc1tRWm6MT0fg0MJa44MTvP65EuSkKrfnRV-cb3d96234443.png",
                    "/images/AB6AXuAMocH4LMHOaABtsXPFSXESM2l_x9HII7zVUhY5z_r3mWMcQtjCwBNOcFxHt0ItjG_hi7z0UYnSgturbl2rJSQ3PqeuxItP-e8e8a341345e.png",
                    "/images/AB6AXuCaiwkSA9Rm33WQmr1IjabOOlw2m_La2uZtVRlxXNG-ra92VkUqTYwU7APpJYv3B4I_rLjmhQAceRpcI7zoqt2zhdd18YdF-84369b413283.png"
                ),
                "With 120 feet of direct Biscayne Bay frontage, this newly completed compound pairs board-formed concrete with deep planted courtyards. The private seawall and dock accommodate vessels up to 130 feet with shore power.",
                List.of(
                    "120 linear feet of open bay frontage with concrete seawall",
                    "Deep-water dock accommodating yachts up to 130 feet",
                    "Shaded central courtyard with mature tropical canopy",
                    "Roof terrace facing downtown Miami and sunset views"
                ),
                List.of("Deep Water Dock", "Infinity Pool", "Smart Home", "Rooftop Deck", "Spa", "Private Beach"),
                "adv-claire", "A+ (99%)", "18.6 kW", "72 F Balanced", "16 Zones Active",
                25.7916, -80.1588,
                List.of("Biscayne Bay Marina (2 min)", "Miami Design District (11 min)", "Lincoln Road (8 min)", "Miami Intl Airport (19 min)")
            ),
            buildProperty(
                "prop-aspen-glass-sanctuary",
                "Red Mountain Ridge House",
                "Year-round alpine home in blackened timber and basalt",
                "11900000",
                "740 Red Mountain Road, Aspen, CO",
                "Aspen",
                "Red Mountain",
                "Modern Estate",
                5, 6, 7600, "3.2 Acres", 2024, "ALPINE", false, 4.93,
                "/images/AB6AXuA-nDkYsq_ph3rxv4EADFBdG3Hr6Jix-nJCzvwskxhkmpu6tGkgxgSJPsXzUXrm5WRy--oESYz9C3cv_2zf2FCAEt6IYHDS-2e872815fe00.png",
                List.of(
                    "/images/AB6AXuA-nDkYsq_ph3rxv4EADFBdG3Hr6Jix-nJCzvwskxhkmpu6tGkgxgSJPsXzUXrm5WRy--oESYz9C3cv_2zf2FCAEt6IYHDS-2e872815fe00.png",
                    "/images/AB6AXuDqqFzu0H7vOOaASMpsjJBST3rze-8WOXBWpFcjrY2rcgZHy3qKor7B5sIIV-PGre8DG1ATfL5YYaU-KlB5ikctwDDXSTz3-57452cc7e249.png",
                    "/images/AB6AXuAHFY7sQ67vwIefOsQEZ5ZAbfpEZq2p3HqnIe-sgoIN0l_Q5M6jvCIB1gy7EcUWs_fP5eI2G2qC_cqwOiCW3VmBpLN5_Yhj-692499c9f75f.png"
                ),
                "Framing Ajax Mountain through triple-pane low-iron glass, this Red Mountain residence blends charred cedar siding with Colorado basalt. Heated limestone terraces and a closed-loop geothermal plant support comfortable winter living.",
                List.of(
                    "Direct mountain views across the Roaring Fork Valley",
                    "Closed-loop geothermal heating and snow-melt driveway",
                    "Equipped ski locker room with radiant boot drying",
                    "Stone-lined wine room and indoor lap pool"
                ),
                List.of("Ski Access", "Smart Home", "Geothermal Heating", "Indoor Pool", "Heated Driveway", "Wine Cellar"),
                "adv-david", "A++ (100%)", "11.0 kW", "70 F Hydronic", "10 Zones Active",
                39.2055, -106.8240,
                List.of("Aspen Mountain Gondola (7 min)", "Downtown Aspen Core (6 min)", "Rio Grande Trail (5 min)", "Aspen/Pitkin Airport (12 min)")
            ),
            buildProperty(
                "prop-dubai-palm-sanctuary",
                "Frond G Beach Villa",
                "Gated Gulf-front residence with private shoreline",
                "24500000",
                "Frond G, Palm Jumeirah, Dubai, UAE",
                "Dubai",
                "Palm Jumeirah",
                "Villa",
                8, 11, 14800, "1.2 Acres", 2025, "FEATURED", true, 5.0,
                "/images/AB6AXuAiVLgd1oPbGh9naD7TmHDGamdABVFIDhgI48cHhf621JT-3NzIissvfBlBYpaFbA9e5hU_1I_XLGPcuQxtjtOKdy3pVZfb-fb9f9e643846.png",
                List.of(
                    "/images/AB6AXuAiVLgd1oPbGh9naD7TmHDGamdABVFIDhgI48cHhf621JT-3NzIissvfBlBYpaFbA9e5hU_1I_XLGPcuQxtjtOKdy3pVZfb-fb9f9e643846.png",
                    "/images/AB6AXuCpenHFTF3i53_5ELnfMBf8uJqOqmktl3lnxVtThqKZFFVfFd449QvSBdXpzeCyOtM8rU2KbE3ZnKpIZq1JOz2ASmbELX-M-b479aed4d661.png",
                    "/images/AB6AXuAMocH4LMHOaABtsXPFSXESM2l_x9HII7zVUhY5z_r3mWMcQtjCwBNOcFxHt0ItjG_hi7z0UYnSgturbl2rJSQ3PqeuxItP-e8e8a341345e.png"
                ),
                "Positioned on the quiet tip of Frond G, this custom residence faces west across the Arabian Gulf. Limestone facades, double-height entertaining volumes, and 150 feet of private sand create rare privacy inside the city.",
                List.of(
                    "150 feet of private west-facing shoreline",
                    "Double-height reception rooms with custom bronze screens",
                    "Dedicated staff wing and service kitchen",
                    "Subterranean parking gallery and wellness suite"
                ),
                List.of("Private Beach", "Infinity Pool", "Smart Home", "Auto Gallery", "Private Spa"),
                "adv-nadia", "A+ (96%)", "24.5 kW", "68 F Chilled", "24 Zones Active",
                25.1157, 55.1280,
                List.of("Nakheel Mall & Monorail (6 min)", "Atlantis The Palm (9 min)", "Dubai Marina (15 min)", "DXB Airport (32 min)")
            ),
            buildProperty(
                "prop-riviera-cliff-villa",
                "Villa Les Oliviers",
                "Terraced limestone residence on Cap d'Antibes",
                "16800000",
                "Chemin de la Garoupe, Cap d'Antibes, France",
                "Antibes",
                "French Riviera",
                "Modern Estate",
                6, 8, 8900, "2.1 Acres", 2024, "COASTAL", false, 4.96,
                "/images/AB6AXuBl_rmM5GWJNxOBJP7-FMeSr39QE8cCMIR05JXgcEkJinI_unBZ-uhbhZb1E-Yl0IToJ0rTeVtmtqgPX2SyLe1T2bXQ8vRZ-b7bec4d0dc68.png",
                List.of(
                    "/images/AB6AXuBl_rmM5GWJNxOBJP7-FMeSr39QE8cCMIR05JXgcEkJinI_unBZ-uhbhZb1E-Yl0IToJ0rTeVtmtqgPX2SyLe1T2bXQ8vRZ-b7bec4d0dc68.png",
                    "/images/AB6AXuAU4repQ4O1N1iZdx1X9qtNVcnLRm3gB2Udw5Vjjuva3AkFsJzcYoydrRdhj5Vr5IUwUpHVx0YhjemfSsVemq-9_1bciLKU-6f54a8eb5a25.png",
                    "/images/AB6AXuDqqFzu0H7vOOaASMpsjJBST3rze-8WOXBWpFcjrY2rcgZHy3qKor7B5sIIV-PGre8DG1ATfL5YYaU-KlB5ikctwDDXSTz3-57452cc7e249.png"
                ),
                "Surrounded by mature olive groves on the Cap d'Antibes peninsula, Villa Les Oliviers balances dry-laid Provencal stone terraces with clean contemporary glazing, a sunken tennis court, and views across the Bay of Cannes.",
                List.of(
                    "Unobstructed sightlines toward Cannes and the Lerins Islands",
                    "Landscaped two-acre grounds with century-old olive trees",
                    "Private path leading toward a sheltered rocky cove",
                    "Independent caretaker cottage and service entry"
                ),
                List.of("Private Cove", "Tennis Court", "Wine Cellar", "Infinity Pool", "Smart Home", "Staff Quarters"),
                "adv-david", "A (97%)", "15.4 kW", "72 F Balanced", "14 Zones Active",
                43.5535, 7.1319,
                List.of("Plage de la Garoupe (4 min)", "Port Vauban Marina (9 min)", "Antibes Old Town (10 min)", "Nice Cote d'Azur Airport (25 min)")
            )
        ));
    }

    private Property buildProperty(
        String id, String title, String tagline, String price, String location, String city,
        String neighborhood, String type, int beds, double baths, int sqft, String lotSize,
        int yearBuilt, String badge, boolean featured, double rating, String mainImage,
        List<String> gallery, String description, List<String> highlights, List<String> amenities,
        String advisorId, String energy, String solar, String hvac, String security,
        Double latitude, Double longitude, List<String> nearbyPlaces
    ) {
        Property p = new Property();
        p.setId(id);
        p.setTitle(title);
        p.setTagline(tagline);
        p.setPrice(new BigDecimal(price));
        p.setLocation(location);
        p.setCity(city);
        p.setNeighborhood(neighborhood);
        p.setPropertyType(type);
        p.setBeds(beds);
        p.setBaths(baths);
        p.setSqft(sqft);
        p.setLotSize(lotSize);
        p.setYearBuilt(yearBuilt);
        p.setStatus("Active");
        p.setBadge(badge);
        p.setFeatured(featured);
        p.setRating(rating);
        p.setMainImage(mainImage);
        p.setGallery(gallery);
        p.setDescription(description);
        p.setHighlights(highlights);
        p.setAmenities(amenities);
        p.setAdvisorId(advisorId);
        p.setDigitalTwinAvailable(true);
        p.setEnergyEfficiency(energy);
        p.setSolarOutput(solar);
        p.setHvacStatus(hvac);
        p.setSecurityZones(security);
        p.setLatitude(latitude);
        p.setLongitude(longitude);
        p.setNearbyPlaces(nearbyPlaces);
        return p;
    }
}
