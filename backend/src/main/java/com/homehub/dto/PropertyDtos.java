package com.homehub.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;

public final class PropertyDtos {

    private PropertyDtos() {}

    public record TelemetryDto(
        String energyEfficiency,
        String solarOutput,
        String hvacStatus,
        String securityZones
    ) {}

    public record PropertyResponse(
        String id,
        String title,
        String tagline,
        BigDecimal price,
        String priceFormatted,
        String location,
        String city,
        String neighborhood,
        String type,
        int beds,
        double baths,
        int sqft,
        String lotSize,
        int yearBuilt,
        String status,
        String badge,
        boolean featured,
        double rating,
        String mainImage,
        List<String> gallery,
        String description,
        List<String> highlights,
        List<String> amenities,
        String advisorId,
        boolean digitalTwinAvailable,
        TelemetryDto telemetry,
        Double latitude,
        Double longitude,
        String googleMapsUrl,
        String openStreetMapUrl,
        String mapProvider,
        List<String> nearbyPlaces,
        Instant createdAt
    ) {}

    public record CreatePropertyRequest(
        @NotBlank(message = "Address or title is required")
        @Size(max = 180)
        String title,

        @Size(max = 240)
        String tagline,

        @NotNull(message = "Price is required")
        @DecimalMin(value = "100000", message = "Listing price must be at least $100,000")
        BigDecimal price,

        @NotBlank(message = "Location is required")
        @Size(max = 220)
        String location,

        @NotBlank(message = "City is required")
        @Size(max = 80)
        String city,

        @Size(max = 100)
        String neighborhood,

        @NotBlank(message = "Property type is required")
        @Size(max = 60)
        String type,

        @Min(0) @Max(40)
        int beds,

        @DecimalMin("0.5")
        double baths,

        @Min(300) @Max(200000)
        int sqft,

        @Size(max = 60)
        String lotSize,

        @Min(1850) @Max(2030)
        int yearBuilt,

        @Size(max = 2000)
        String description,

        @Size(max = 500)
        String mainImage,

        List<String> amenities,
        List<String> highlights,
        Double latitude,
        Double longitude
    ) {}
}
