package com.homehub.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

import java.util.List;

public final class ChatDtos {

    private ChatDtos() {}

    public record ChatPreferences(
        Double maxBudget,
        Double minBudget,
        String preferredCity,
        String preferredType,
        Integer minBeds,
        List<String> amenities,
        String lifestyle
    ) {}

    public record ChatRequest(
        @NotBlank(message = "Message is required")
        @Size(max = 800, message = "Message is too long")
        String message,
        ChatPreferences preferences
    ) {}

    public record RecommendedProperty(
        String id,
        String title,
        String city,
        String type,
        String priceFormatted,
        int beds,
        double baths,
        int sqft,
        String mainImage,
        int matchScore,
        List<String> matchReasons
    ) {}

    public record RecommendedAdvisor(
        String id,
        String name,
        String title,
        String email
    ) {}

    public record ChatResponse(
        String reply,
        ChatPreferences extractedPreferences,
        List<RecommendedProperty> recommendations,
        RecommendedAdvisor advisor,
        List<String> followUpSuggestions
    ) {}
}
