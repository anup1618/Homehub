package com.homehub.service;

import com.homehub.domain.VisitLog;
import com.homehub.dto.VisitDtos.AnalyticsSummaryResponse;
import com.homehub.dto.VisitDtos.RecordVisitRequest;
import com.homehub.dto.VisitDtos.VisitItem;
import com.homehub.repository.TourBookingRepository;
import com.homehub.repository.VisitLogRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
public class AnalyticsService {

    private final VisitLogRepository visitLogRepository;
    private final TourBookingRepository tourBookingRepository;

    public AnalyticsService(VisitLogRepository visitLogRepository, TourBookingRepository tourBookingRepository) {
        this.visitLogRepository = visitLogRepository;
        this.tourBookingRepository = tourBookingRepository;
    }

    @Transactional
    public VisitItem record(RecordVisitRequest req) {
        VisitLog log = new VisitLog();
        log.setSessionId(req.sessionId().trim());
        log.setUserEmail(req.userEmail() != null ? req.userEmail().trim() : null);
        log.setPagePath(req.pagePath().trim());
        log.setPropertyId(req.propertyId());
        log.setPropertyTitle(req.propertyTitle());
        log.setReferrer(req.referrer() != null ? req.referrer().trim() : "Direct");
        log.setDeviceType(req.deviceType() != null ? req.deviceType().trim() : "Desktop");

        VisitLog saved = visitLogRepository.save(log);
        return toItem(saved);
    }

    @Transactional(readOnly = true)
    public AnalyticsSummaryResponse summarize() {
        List<VisitLog> all = visitLogRepository.findAll();
        long uniqueSessions = all.stream()
            .map(VisitLog::getSessionId)
            .distinct()
            .count();

        Map<String, Long> byPage = all.stream()
            .collect(Collectors.groupingBy(VisitLog::getPagePath, LinkedHashMap::new, Collectors.counting()));

        List<VisitItem> recent = visitLogRepository.findTop50ByOrderByCreatedAtDesc()
            .stream()
            .map(this::toItem)
            .toList();

        return new AnalyticsSummaryResponse(
            all.size(),
            uniqueSessions,
            tourBookingRepository.count(),
            byPage,
            recent
        );
    }

    private VisitItem toItem(VisitLog v) {
        return new VisitItem(
            v.getId(),
            v.getSessionId(),
            v.getUserEmail(),
            v.getPagePath(),
            v.getPropertyId(),
            v.getPropertyTitle(),
            v.getReferrer(),
            v.getDeviceType(),
            v.getCreatedAt()
        );
    }
}
