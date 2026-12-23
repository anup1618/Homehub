package com.homehub.service;

import com.homehub.domain.Property;
import com.homehub.dto.ValuationDtos.ValuationRequest;
import com.homehub.dto.ValuationDtos.ValuationResponse;
import com.homehub.repository.PropertyRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;

@Service
public class ValuationService {

    private static final Map<String, Double> BASE_RATE_BY_TYPE = Map.of(
        "penthouse", 1850.0,
        "waterfront", 1600.0,
        "villa", 1380.0,
        "modern estate", 1420.0
    );

    private static final Map<String, Double> CITY_MULTIPLIER = Map.of(
        "new york", 1.24,
        "dubai", 1.12,
        "antibes", 1.18,
        "french riviera", 1.18,
        "aspen", 1.16,
        "miami", 1.05,
        "los angeles", 1.08
    );

    private final PropertyRepository propertyRepository;

    public ValuationService(PropertyRepository propertyRepository) {
        this.propertyRepository = propertyRepository;
    }

    @Transactional(readOnly = true)
    public ValuationResponse estimate(ValuationRequest req) {
        String cityKey = req.city().trim().toLowerCase();
        String typeKey = req.type().trim().toLowerCase();

        List<Property> allProps = propertyRepository.findAll();
        List<Property> comparables = allProps.stream()
            .filter(p -> p.getCity().equalsIgnoreCase(req.city().trim())
                || p.getPropertyType().equalsIgnoreCase(req.type().trim()))
            .filter(p -> p.getSqft() > 0)
            .toList();

        double comparableRate = comparables.stream()
            .mapToDouble(p -> p.getPrice().doubleValue() / p.getSqft())
            .average()
            .orElse(0.0);

        double baseTypeRate = BASE_RATE_BY_TYPE.getOrDefault(typeKey, 1250.0);
        double cityFactor = CITY_MULTIPLIER.getOrDefault(cityKey, 1.0);

        double blendedRate = comparableRate > 0
            ? (comparableRate * 0.55) + (baseTypeRate * cityFactor * 0.45)
            : baseTypeRate * cityFactor;

        int age = Math.max(0, 2026 - req.yearBuilt());
        double ageAdjustment = age <= 5 ? 1.06 : age <= 15 ? 1.0 : 0.94;
        double amenityPremium = Math.min(req.amenityCount(), 12) * 285_000.0;

        long estimate = roundToNearest(req.sqft() * blendedRate * ageAdjustment + amenityPremium, 25_000L);
        long low = roundToNearest(Math.round(estimate * 0.92), 25_000L);
        long high = roundToNearest(Math.round(estimate * 1.10), 25_000L);
        long perSqft = Math.round((double) estimate / req.sqft());

        List<String> factors = new ArrayList<>();
        factors.add("Blended $/sqft benchmark: $" + String.format("%,d", Math.round(blendedRate)));
        factors.add("Construction year adjustment: " + req.yearBuilt() + " (" + String.format("%.0f%%", (ageAdjustment - 1.0) * 100) + ")");
        factors.add("Amenity contribution: " + req.amenityCount() + " selected features");
        factors.add(comparables.size() + " active comparable listings analyzed");

        return new ValuationResponse(
            low,
            estimate,
            high,
            perSqft,
            comparables.size(),
            "Comparable-weighted regression across active inventory and market multipliers",
            factors
        );
    }

    private long roundToNearest(double value, long step) {
        return Math.round(value / step) * step;
    }
}
