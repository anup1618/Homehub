package com.homehub.service;

import com.homehub.domain.Property;
import com.homehub.dto.PropertyDtos.CreatePropertyRequest;
import com.homehub.dto.PropertyDtos.PropertyResponse;
import com.homehub.dto.PropertyDtos.TelemetryDto;
import com.homehub.exception.ResourceNotFoundException;
import com.homehub.repository.PropertyRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.text.NumberFormat;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.Locale;
import java.util.UUID;

@Service
public class PropertyService {

    private static final String DEFAULT_IMAGE =
        "/images/AB6AXuAU4repQ4O1N1iZdx1X9qtNVcnLRm3gB2Udw5Vjjuva3AkFsJzcYoydrRdhj5Vr5IUwUpHVx0YhjemfSsVemq-9_1bciLKU-6f54a8eb5a25.png";

    private final PropertyRepository propertyRepository;

    public PropertyService(PropertyRepository propertyRepository) {
        this.propertyRepository = propertyRepository;
    }

    @Transactional(readOnly = true)
    public List<PropertyResponse> search(
        String keyword,
        String type,
        Double minPrice,
        Double maxPrice,
        Integer minBeds,
        String sortBy,
        Boolean featured
    ) {
        List<Property> source = Boolean.TRUE.equals(featured)
            ? propertyRepository.findByFeaturedTrueOrderByCreatedAtDesc()
            : propertyRepository.findAllByOrderByCreatedAtDesc();

        String normalizedKeyword = keyword == null ? "" : keyword.trim().toLowerCase(Locale.ROOT);
        String normalizedType = type == null ? "" : type.trim().toLowerCase(Locale.ROOT);

        List<Property> filtered = source.stream()
            .filter(p -> normalizedKeyword.isEmpty() || matchesKeyword(p, normalizedKeyword))
            .filter(p -> normalizedType.isEmpty() || normalizedType.equals("all")
                || p.getPropertyType().equalsIgnoreCase(type.trim()))
            .filter(p -> minPrice == null || p.getPrice().doubleValue() >= minPrice)
            .filter(p -> maxPrice == null || p.getPrice().doubleValue() <= maxPrice)
            .filter(p -> minBeds == null || p.getBeds() >= minBeds)
            .sorted(resolveComparator(sortBy))
            .toList();

        return filtered.stream().map(this::toResponse).toList();
    }

    @Transactional(readOnly = true)
    public PropertyResponse getById(String id) {
        Property property = propertyRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Property not found: " + id));
        return toResponse(property);
    }

    @Transactional
    public PropertyResponse create(CreatePropertyRequest req) {
        Property property = new Property();
        property.setId("prop-" + UUID.randomUUID().toString().substring(0, 8));
        property.setTitle(req.title().trim());
        property.setTagline(req.tagline() != null && !req.tagline().isBlank()
            ? req.tagline().trim()
            : "Private architectural residence");
        property.setPrice(req.price());
        property.setLocation(req.location().trim());
        property.setCity(req.city().trim());
        property.setNeighborhood(req.neighborhood() != null && !req.neighborhood().isBlank()
            ? req.neighborhood().trim()
            : req.city().trim());
        property.setPropertyType(req.type().trim());
        property.setBeds(req.beds());
        property.setBaths(req.baths());
        property.setSqft(req.sqft());
        property.setLotSize(req.lotSize() != null && !req.lotSize().isBlank() ? req.lotSize().trim() : "N/A");
        property.setYearBuilt(req.yearBuilt());
        property.setStatus("Active");
        property.setBadge("NEW");
        property.setFeatured(false);
        property.setRating(4.9);

        String img = (req.mainImage() != null && !req.mainImage().isBlank()) ? req.mainImage().trim() : DEFAULT_IMAGE;
        property.setMainImage(img);
        property.setGallery(List.of(img));
        property.setDescription(req.description() != null && !req.description().isBlank()
            ? req.description().trim()
            : "Privately represented residence offered through HomeHub.");
        property.setAmenities(req.amenities() != null ? new ArrayList<>(req.amenities()) : new ArrayList<>());
        property.setHighlights(req.highlights() != null ? new ArrayList<>(req.highlights()) : List.of("Private representation available upon request"));
        property.setAdvisorId("adv-claire");
        property.setDigitalTwinAvailable(false);
        property.setEnergyEfficiency("Pending Assessment");
        property.setSolarOutput("Pending Review");
        property.setHvacStatus("Standard Multi-Zone");
        property.setSecurityZones("Private Perimeter");
        property.setLatitude(req.latitude());
        property.setLongitude(req.longitude());
        property.setNearbyPlaces(List.of("Open in map to view nearby schools, parks, and transit"));

        return toResponse(propertyRepository.save(property));
    }

    @Transactional
    public void delete(String id) {
        if (!propertyRepository.existsById(id)) {
            throw new ResourceNotFoundException("Property not found: " + id);
        }
        propertyRepository.deleteById(id);
    }

    private boolean matchesKeyword(Property p, String q) {
        return contains(p.getTitle(), q)
            || contains(p.getLocation(), q)
            || contains(p.getCity(), q)
            || contains(p.getNeighborhood(), q)
            || contains(p.getPropertyType(), q);
    }

    private boolean contains(String value, String q) {
        return value != null && value.toLowerCase(Locale.ROOT).contains(q);
    }

    private Comparator<Property> resolveComparator(String sortBy) {
        if (sortBy == null) {
            return Comparator.comparing(Property::isFeatured).reversed();
        }
        return switch (sortBy) {
            case "price-asc" -> Comparator.comparing(Property::getPrice);
            case "price-desc" -> Comparator.comparing(Property::getPrice).reversed();
            case "sqft" -> Comparator.comparingInt(Property::getSqft).reversed();
            default -> Comparator.comparing(Property::isFeatured).reversed()
                .thenComparing(Property::getCreatedAt, Comparator.nullsLast(Comparator.reverseOrder()));
        };
    }

    public PropertyResponse toResponse(Property p) {
        NumberFormat fmt = NumberFormat.getCurrencyInstance(Locale.US);
        fmt.setMaximumFractionDigits(0);
        String googleMapsUrl = buildGoogleMapsUrl(p);
        String osmUrl = buildOpenStreetMapUrl(p);
        return new PropertyResponse(
            p.getId(),
            p.getTitle(),
            p.getTagline(),
            p.getPrice(),
            fmt.format(p.getPrice()),
            p.getLocation(),
            p.getCity(),
            p.getNeighborhood(),
            p.getPropertyType(),
            p.getBeds(),
            p.getBaths(),
            p.getSqft(),
            p.getLotSize(),
            p.getYearBuilt(),
            p.getStatus(),
            p.getBadge(),
            p.isFeatured(),
            p.getRating(),
            p.getMainImage(),
            List.copyOf(p.getGallery()),
            p.getDescription(),
            List.copyOf(p.getHighlights()),
            List.copyOf(p.getAmenities()),
            p.getAdvisorId(),
            p.isDigitalTwinAvailable(),
            new TelemetryDto(p.getEnergyEfficiency(), p.getSolarOutput(), p.getHvacStatus(), p.getSecurityZones()),
            p.getLatitude(),
            p.getLongitude(),
            googleMapsUrl,
            osmUrl,
            "OpenStreetMap (Leaflet) + Google Maps Links",
            List.copyOf(p.getNearbyPlaces()),
            p.getCreatedAt()
        );
    }

    private String buildGoogleMapsUrl(Property p) {
        if (p.getLatitude() != null && p.getLongitude() != null) {
            return "https://www.google.com/maps/search/?api=1&query=" + p.getLatitude() + "," + p.getLongitude();
        }
        String encoded = URLEncoder.encode(p.getLocation() != null ? p.getLocation() : p.getCity(), StandardCharsets.UTF_8);
        return "https://www.google.com/maps/search/?api=1&query=" + encoded;
    }

    private String buildOpenStreetMapUrl(Property p) {
        if (p.getLatitude() != null && p.getLongitude() != null) {
            return "https://www.openstreetmap.org/?mlat=" + p.getLatitude() + "&mlon=" + p.getLongitude()
                + "#map=15/" + p.getLatitude() + "/" + p.getLongitude();
        }
        String encoded = URLEncoder.encode(p.getLocation() != null ? p.getLocation() : p.getCity(), StandardCharsets.UTF_8);
        return "https://www.openstreetmap.org/search?query=" + encoded;
    }
}
