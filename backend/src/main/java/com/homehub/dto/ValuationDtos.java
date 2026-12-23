package com.homehub.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

import java.util.List;

public final class ValuationDtos {

    private ValuationDtos() {}

    public record ValuationRequest(
        @NotBlank
        @Size(max = 80)
        String city,

        @NotBlank
        @Size(max = 60)
        String type,

        @Min(400) @Max(150000)
        int sqft,

        @Min(0) @Max(30)
        int amenityCount,

        @Min(1850) @Max(2030)
        int yearBuilt
    ) {}

    public record ValuationResponse(
        long lowEstimate,
        long estimatedValue,
        long highEstimate,
        long pricePerSqft,
        int comparableCount,
        String methodology,
        List<String> factors
    ) {}
}
