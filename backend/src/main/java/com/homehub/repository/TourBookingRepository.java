package com.homehub.repository;

import com.homehub.domain.TourBooking;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface TourBookingRepository extends JpaRepository<TourBooking, String> {
    List<TourBooking> findByEmailIgnoreCaseOrderByCreatedAtDesc(String email);
    List<TourBooking> findAllByOrderByCreatedAtDesc();
}
