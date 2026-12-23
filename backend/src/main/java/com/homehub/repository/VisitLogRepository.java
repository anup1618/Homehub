package com.homehub.repository;

import com.homehub.domain.VisitLog;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface VisitLogRepository extends JpaRepository<VisitLog, Long> {
    List<VisitLog> findTop50ByOrderByCreatedAtDesc();
}
