package com.homehub.repository;

import com.homehub.domain.SavedProperty;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface SavedPropertyRepository extends JpaRepository<SavedProperty, Long> {
    List<SavedProperty> findByClientKeyOrderByCreatedAtDesc(String clientKey);
    Optional<SavedProperty> findByClientKeyAndPropertyId(String clientKey, String propertyId);
    void deleteByClientKeyAndPropertyId(String clientKey, String propertyId);
}
