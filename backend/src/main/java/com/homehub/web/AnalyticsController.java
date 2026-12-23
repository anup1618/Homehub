package com.homehub.web;

import com.homehub.dto.VisitDtos.AnalyticsSummaryResponse;
import com.homehub.dto.VisitDtos.RecordVisitRequest;
import com.homehub.dto.VisitDtos.VisitItem;
import com.homehub.service.AnalyticsService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/analytics")
public class AnalyticsController {

    private final AnalyticsService analyticsService;

    public AnalyticsController(AnalyticsService analyticsService) {
        this.analyticsService = analyticsService;
    }

    @PostMapping("/visits")
    public ResponseEntity<VisitItem> recordVisit(@Valid @RequestBody RecordVisitRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(analyticsService.record(request));
    }

    @GetMapping("/summary")
    public AnalyticsSummaryResponse summary() {
        return analyticsService.summarize();
    }
}
