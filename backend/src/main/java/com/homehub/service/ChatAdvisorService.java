package com.homehub.service;

import com.homehub.domain.Advisor;
import com.homehub.domain.Property;
import com.homehub.dto.ChatDtos.ChatPreferences;
import com.homehub.dto.ChatDtos.ChatRequest;
import com.homehub.dto.ChatDtos.ChatResponse;
import com.homehub.dto.ChatDtos.RecommendedAdvisor;
import com.homehub.dto.ChatDtos.RecommendedProperty;
import com.homehub.repository.AdvisorRepository;
import com.homehub.repository.PropertyRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.text.NumberFormat;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Set;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

@Service
public class ChatAdvisorService {

    private static final Pattern MAX_BUDGET_PATTERN = Pattern.compile(
        "(?:under|below|max|maximum|up to|less than|<=?)\\s*\\$?\\s*(\\d+(?:\\.\\d+)?)\\s*(m|million|k|b)?",
        Pattern.CASE_INSENSITIVE
    );
    private static final Pattern MIN_BUDGET_PATTERN = Pattern.compile(
        "(?:over|above|min|minimum|at least|from|>=?)\\s*\\$?\\s*(\\d+(?:\\.\\d+)?)\\s*(m|million|k|b)?",
        Pattern.CASE_INSENSITIVE
    );
    private static final Pattern BEDS_PATTERN = Pattern.compile(
        "(\\d+)\\s*\\+?\\s*(?:bed|beds|bedroom|bedrooms|br)\\b",
        Pattern.CASE_INSENSITIVE
    );

    private static final Map<String, String> CITY_ALIASES = Map.ofEntries(
        Map.entry("bel air", "Los Angeles"),
        Map.entry("beverly hills", "Los Angeles"),
        Map.entry("los angeles", "Los Angeles"),
        Map.entry("la ", "Los Angeles"),
        Map.entry("california", "Los Angeles"),
        Map.entry("manhattan", "New York"),
        Map.entry("new york", "New York"),
        Map.entry("nyc", "New York"),
        Map.entry("park avenue", "New York"),
        Map.entry("miami", "Miami"),
        Map.entry("biscayne", "Miami"),
        Map.entry("venetian", "Miami"),
        Map.entry("florida", "Miami"),
        Map.entry("aspen", "Aspen"),
        Map.entry("colorado", "Aspen"),
        Map.entry("red mountain", "Aspen"),
        Map.entry("dubai", "Dubai"),
        Map.entry("palm jumeirah", "Dubai"),
        Map.entry("uae", "Dubai"),
        Map.entry("antibes", "Antibes"),
        Map.entry("riviera", "Antibes"),
        Map.entry("france", "Antibes"),
        Map.entry("cannes", "Antibes")
    );

    private static final List<String> KNOWN_AMENITIES = List.of(
        "Infinity Pool", "Wine Cellar", "Private Spa", "Spa", "Private Beach",
        "Deep Water Dock", "Ski Access", "Geothermal Heating", "Indoor Pool",
        "Tennis Court", "Private Elevator", "Concierge", "Rooftop Deck",
        "EV Fast Charging", "Auto Gallery", "Smart Home", "Staff Quarters"
    );

    private final PropertyRepository propertyRepository;
    private final AdvisorRepository advisorRepository;

    public ChatAdvisorService(PropertyRepository propertyRepository, AdvisorRepository advisorRepository) {
        this.propertyRepository = propertyRepository;
        this.advisorRepository = advisorRepository;
    }

    @Transactional(readOnly = true)
    public ChatResponse recommend(ChatRequest request) {
        String text = request.message().trim();
        String lower = text.toLowerCase(Locale.ROOT);
        ChatPreferences prefs = mergePreferences(lower, request.preferences());

        List<Property> properties = propertyRepository.findAll();
        NumberFormat currency = NumberFormat.getCurrencyInstance(Locale.US);
        currency.setMaximumFractionDigits(0);

        List<ScoredProperty> scored = properties.stream()
            .map(p -> scoreProperty(p, prefs, lower, currency))
            .sorted(Comparator.comparingInt(ScoredProperty::score).reversed())
            .limit(3)
            .toList();

        List<RecommendedProperty> recommendations = scored.stream()
            .map(ScoredProperty::dto)
            .toList();

        RecommendedAdvisor advisor = resolveAdvisor(scored);
        String reply = composeReply(text, prefs, recommendations, advisor, currency);
        List<String> followUps = buildFollowUps(prefs);

        return new ChatResponse(reply, prefs, recommendations, advisor, followUps);
    }

    private ChatPreferences mergePreferences(String lower, ChatPreferences prior) {
        Double maxBudget = prior != null ? prior.maxBudget() : null;
        Double minBudget = prior != null ? prior.minBudget() : null;
        String city = prior != null ? prior.preferredCity() : null;
        String type = prior != null ? prior.preferredType() : null;
        Integer minBeds = prior != null ? prior.minBeds() : null;
        String lifestyle = prior != null ? prior.lifestyle() : null;
        Set<String> amenities = new LinkedHashSet<>();
        if (prior != null && prior.amenities() != null) {
            amenities.addAll(prior.amenities());
        }

        Double parsedMax = extractAmount(MAX_BUDGET_PATTERN, lower);
        if (parsedMax != null) maxBudget = parsedMax;

        Double parsedMin = extractAmount(MIN_BUDGET_PATTERN, lower);
        if (parsedMin != null) minBudget = parsedMin;

        Matcher bedMatcher = BEDS_PATTERN.matcher(lower);
        if (bedMatcher.find()) {
            minBeds = Integer.parseInt(bedMatcher.group(1));
        }

        for (Map.Entry<String, String> entry : CITY_ALIASES.entrySet()) {
            if (lower.contains(entry.getKey())) {
                city = entry.getValue();
                break;
            }
        }

        if (lower.contains("penthouse") || lower.contains("skyline") || lower.contains("high-rise")) {
            type = "Penthouse";
        } else if (lower.contains("waterfront") || lower.contains("bayfront") || lower.contains("yacht") || lower.contains("beach") || lower.contains("ocean")) {
            type = "Waterfront";
        } else if (lower.contains("villa")) {
            type = "Villa";
        } else if (lower.contains("modern estate") || lower.contains("alpine") || lower.contains("chalet") || lower.contains("ski") || lower.contains("mountain")) {
            type = "Modern Estate";
        }

        if (lower.contains("pool")) amenities.add("Infinity Pool");
        if (lower.contains("wine") || lower.contains("cellar")) amenities.add("Wine Cellar");
        if (lower.contains("spa") || lower.contains("sauna") || lower.contains("wellness")) amenities.add("Private Spa");
        if (lower.contains("beach") || lower.contains("shoreline")) amenities.add("Private Beach");
        if (lower.contains("dock") || lower.contains("yacht") || lower.contains("boat")) amenities.add("Deep Water Dock");
        if (lower.contains("ski")) amenities.add("Ski Access");
        if (lower.contains("geothermal") || lower.contains("solar") || lower.contains("eco") || lower.contains("sustain") || lower.contains("energy")) {
            amenities.add("Geothermal Heating");
        }
        if (lower.contains("tennis")) amenities.add("Tennis Court");
        if (lower.contains("elevator")) amenities.add("Private Elevator");
        if (lower.contains("garage") || lower.contains("car") || lower.contains("auto")) amenities.add("Auto Gallery");
        if (lower.contains("ev") || lower.contains("electric car")) amenities.add("EV Fast Charging");

        for (String amenity : KNOWN_AMENITIES) {
            if (lower.contains(amenity.toLowerCase(Locale.ROOT))) {
                amenities.add(amenity);
            }
        }

        if (lower.contains("family") || lower.contains("kids") || lower.contains("spacious")) {
            lifestyle = "family";
        } else if (lower.contains("entertain") || lower.contains("party") || lower.contains("host")) {
            lifestyle = "entertaining";
        } else if (lower.contains("quiet") || lower.contains("private") || lower.contains("seclud") || lower.contains("retreat")) {
            lifestyle = "privacy";
        } else if (lower.contains("eco") || lower.contains("green") || lower.contains("sustain") || lower.contains("efficient")) {
            lifestyle = "sustainability";
        } else if (lower.contains("invest") || lower.contains("value") || lower.contains("best price") || lower.contains("cheapest")) {
            lifestyle = "value";
        }

        return new ChatPreferences(maxBudget, minBudget, city, type, minBeds, new ArrayList<>(amenities), lifestyle);
    }

    private Double extractAmount(Pattern pattern, String text) {
        Matcher m = pattern.matcher(text);
        if (!m.find()) return null;
        double value = Double.parseDouble(m.group(1));
        String unit = m.group(2) != null ? m.group(2).toLowerCase(Locale.ROOT) : "";
        if (unit.startsWith("b")) return value * 1_000_000_000.0;
        if (unit.startsWith("k")) return value * 1_000.0;
        if (unit.startsWith("m") || value < 500) return value * 1_000_000.0;
        return value;
    }

    private ScoredProperty scoreProperty(Property p, ChatPreferences prefs, String lower, NumberFormat currency) {
        int score = 50;
        List<String> reasons = new ArrayList<>();
        double price = p.getPrice().doubleValue();

        if (prefs.preferredCity() != null) {
            if (p.getCity().equalsIgnoreCase(prefs.preferredCity())) {
                score += 28;
                reasons.add("Located in " + p.getCity());
            } else {
                score -= 10;
            }
        }

        if (prefs.preferredType() != null) {
            if (p.getPropertyType().equalsIgnoreCase(prefs.preferredType())
                || (prefs.preferredType().equals("Waterfront") && p.getAmenities().stream().anyMatch(a -> a.toLowerCase(Locale.ROOT).contains("beach") || a.toLowerCase(Locale.ROOT).contains("dock")))) {
                score += 22;
                reasons.add("Matches " + prefs.preferredType().toLowerCase(Locale.ROOT) + " preference");
            }
        }

        if (prefs.maxBudget() != null) {
            if (price <= prefs.maxBudget()) {
                score += 18;
                reasons.add("Within budget (" + currency.format(price) + ")");
            } else {
                score -= 22;
            }
        }

        if (prefs.minBudget() != null && price >= prefs.minBudget()) {
            score += 8;
        }

        if (prefs.minBeds() != null) {
            if (p.getBeds() >= prefs.minBeds()) {
                score += 14;
                reasons.add(p.getBeds() + " bedrooms meets your minimum");
            } else {
                score -= 12;
            }
        }

        if (prefs.amenities() != null && !prefs.amenities().isEmpty()) {
            for (String desired : prefs.amenities()) {
                String dLow = desired.toLowerCase(Locale.ROOT);
                boolean matched = p.getAmenities().stream().anyMatch(a -> a.toLowerCase(Locale.ROOT).contains(dLow)
                    || dLow.contains(a.toLowerCase(Locale.ROOT)));
                if (matched) {
                    score += 12;
                    reasons.add("Includes " + desired);
                }
            }
        }

        if ("family".equals(prefs.lifestyle()) && p.getBeds() >= 6) {
            score += 10;
            reasons.add("Generous layout for family living (" + p.getBeds() + " beds)");
        } else if ("entertaining".equals(prefs.lifestyle()) && p.getSqft() >= 9000) {
            score += 10;
            reasons.add("Expansive " + String.format("%,d", p.getSqft()) + " sq ft entertaining scale");
        } else if ("privacy".equals(prefs.lifestyle()) && (p.getLotSize().contains("Acres") || p.getTitle().contains("Frond"))) {
            score += 10;
            reasons.add("Strong privacy (" + p.getLotSize() + ")");
        } else if ("sustainability".equals(prefs.lifestyle()) && p.getEnergyEfficiency() != null && p.getEnergyEfficiency().startsWith("A+")) {
            score += 14;
            reasons.add("High efficiency rating: " + p.getEnergyEfficiency());
        } else if ("value".equals(prefs.lifestyle())) {
            double ppsf = price / Math.max(p.getSqft(), 1);
            if (ppsf <= 1300) {
                score += 15;
                reasons.add("Strong price/sq ft value ($" + String.format("%,d", Math.round(ppsf)) + "/sq ft)");
            }
        }

        if (reasons.isEmpty()) {
            reasons.add(p.getTagline() != null ? p.getTagline() : p.getCity() + " featured listing");
        }

        int normalizedScore = Math.max(35, Math.min(99, score));
        return new ScoredProperty(
            normalizedScore,
            p.getAdvisorId(),
            new RecommendedProperty(
                p.getId(),
                p.getTitle(),
                p.getCity(),
                p.getPropertyType(),
                currency.format(price),
                p.getBeds(),
                p.getBaths(),
                p.getSqft(),
                p.getMainImage(),
                normalizedScore,
                reasons.stream().limit(3).toList()
            )
        );
    }

    private RecommendedAdvisor resolveAdvisor(List<ScoredProperty> topMatches) {
        if (!topMatches.isEmpty() && topMatches.get(0).advisorId() != null) {
            Advisor found = advisorRepository.findById(topMatches.get(0).advisorId()).orElse(null);
            if (found != null) {
                return new RecommendedAdvisor(found.getId(), found.getName(), found.getTitle(), found.getEmail());
            }
        }
        return advisorRepository.findAll().stream()
            .findFirst()
            .map(a -> new RecommendedAdvisor(a.getId(), a.getName(), a.getTitle(), a.getEmail()))
            .orElse(null);
    }

    private String composeReply(
        String rawMessage,
        ChatPreferences prefs,
        List<RecommendedProperty> recs,
        RecommendedAdvisor advisor,
        NumberFormat currency
    ) {
        String lower = rawMessage.toLowerCase(Locale.ROOT);
        if (lower.matches("^(hi|hello|hey|good morning|good evening).*") && prefs.preferredCity() == null && prefs.maxBudget() == null && prefs.preferredType() == null) {
            return "Tell me what you're looking for — budget, preferred city, bedrooms, or features like a waterfront dock, ski access, or energy efficiency — and I'll rank the best matches from our current portfolio.";
        }

        if (recs.isEmpty()) {
            return "I couldn't find listings right now. Please try adjusting your budget or location.";
        }

        RecommendedProperty best = recs.get(0);
        StringBuilder sb = new StringBuilder();
        sb.append("Based on your preferences");
        List<String> summaryParts = new ArrayList<>();
        if (prefs.preferredCity() != null) summaryParts.add(prefs.preferredCity());
        if (prefs.preferredType() != null) summaryParts.add(prefs.preferredType().toLowerCase(Locale.ROOT));
        if (prefs.maxBudget() != null) summaryParts.add("under " + currency.format(prefs.maxBudget()));
        if (prefs.minBeds() != null) summaryParts.add(prefs.minBeds() + "+ beds");
        if (!summaryParts.isEmpty()) {
            sb.append(" (").append(String.join(", ", summaryParts)).append(")");
        }
        sb.append(", the strongest fit is **").append(best.title()).append("** (")
            .append(best.priceFormatted()).append(", ").append(best.matchScore()).append("% match). ");
        sb.append("Here are my top ").append(recs.size()).append(" recommendations");
        if (advisor != null) {
            sb.append(" — ").append(advisor.name()).append(" is the best partner to walk you through these.");
        } else {
            sb.append(".");
        }
        return sb.toString();
    }

    private List<String> buildFollowUps(ChatPreferences prefs) {
        List<String> tips = new ArrayList<>();
        if (prefs.maxBudget() == null) tips.add("Under $15M");
        if (prefs.preferredCity() == null) tips.add("Show me Miami or Aspen");
        if (prefs.minBeds() == null) tips.add("Need 6+ bedrooms");
        if (prefs.lifestyle() == null) tips.add("Most energy-efficient");
        if (tips.size() > 3) return tips.subList(0, 3);
        if (tips.isEmpty()) return List.of("Best value per sq ft", "Homes with wine cellar", "Private beach options");
        return tips;
    }

    private record ScoredProperty(int score, String advisorId, RecommendedProperty dto) {}
}
