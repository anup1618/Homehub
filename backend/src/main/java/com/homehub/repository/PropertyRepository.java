package com.homehub.repository;

import com.homehub.domain.Property;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface PropertyRepository extends JpaRepository<Property, String> {
    List<Property> findByFeaturedTrueOrderByCreatedAtDesc();
    List<Property> findAllByOrderByCreatedAtDesc();
}
