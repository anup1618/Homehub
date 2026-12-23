package com.homehub.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

import java.time.Instant;
import java.util.List;
import java.util.Map;

public final class VisitDtos {

    private VisitDtos() {}

    public record RecordVisitRequest(
        @NotBlank @Size(max = 100)
        String sessionId,

        @Size(max = 180)
        String userEmail,

        @NotBlank @Size(max = 80)
        String pagePath,

        @Size(max = 80)
        String propertyId,

        @Size(max = 180)
        String propertyTitle,

        @Size(max = 240)
        String referrer,

        @Size(max = 30)
        String deviceType
    ) {}

    public record VisitItem(
        Long id,
        String sessionId,
        String userEmail,
        String pagePath,
        String propertyId,
        String propertyTitle,
        String referrer,
        String deviceType,
        Instant createdAt
    ) {}

    public record AnalyticsSummaryResponse(
        long totalVisits,
        long uniqueSessions,
        long tourBookingsCount,
        Map<String, Long> visitsByPage,
        List<VisitItem> recentVisits
    ) {}
}
