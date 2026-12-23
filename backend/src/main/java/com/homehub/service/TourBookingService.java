package com.homehub.service;

import com.homehub.domain.TourBooking;
import com.homehub.dto.TourDtos.CreateTourRequest;
import com.homehub.dto.TourDtos.TourResponse;
import com.homehub.exception.ResourceNotFoundException;
import com.homehub.repository.PropertyRepository;
import com.homehub.repository.TourBookingRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class TourBookingService {

    private final TourBookingRepository tourBookingRepository;
    private final PropertyRepository propertyRepository;

    public TourBookingService(TourBookingRepository tourBookingRepository, PropertyRepository propertyRepository) {
        this.tourBookingRepository = tourBookingRepository;
        this.propertyRepository = propertyRepository;
    }

    @Transactional
    public TourResponse create(CreateTourRequest req) {
        String title = req.propertyTitle();
        if (title == null || title.isBlank()) {
            title = propertyRepository.findById(req.propertyId())
                .map(p -> p.getTitle())
                .orElse("Private Estate Showing");
        }

        TourBooking booking = new TourBooking();
        booking.setPropertyId(req.propertyId().trim());
        booking.setPropertyTitle(title.trim());
        booking.setFullName(req.fullName().trim());
        booking.setEmail(req.email().trim().toLowerCase());
        booking.setPhone(req.phone() != null ? req.phone().trim() : null);
        booking.setTourDate(req.tourDate());
        booking.setTourTime(req.tourTime().trim());
        booking.setTourType(req.tourType() != null && !req.tourType().isBlank()
            ? req.tourType().trim()
            : "Private In-Person Showing");
        booking.setNotes(req.notes() != null ? req.notes().trim() : "");
        booking.setStatus("confirmed");

        return toResponse(tourBookingRepository.save(booking));
    }

    @Transactional(readOnly = true)
    public List<TourResponse> list(String email) {
        List<TourBooking> rows = (email != null && !email.isBlank())
            ? tourBookingRepository.findByEmailIgnoreCaseOrderByCreatedAtDesc(email.trim())
            : tourBookingRepository.findAllByOrderByCreatedAtDesc();
        return rows.stream().map(this::toResponse).toList();
    }

    @Transactional
    public void cancel(String id) {
        TourBooking booking = tourBookingRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Tour booking not found: " + id));
        booking.setStatus("cancelled");
        tourBookingRepository.save(booking);
    }

    private TourResponse toResponse(TourBooking b) {
        return new TourResponse(
            b.getId(),
            b.getPropertyId(),
            b.getPropertyTitle(),
            b.getFullName(),
            b.getEmail(),
            b.getPhone(),
            b.getTourDate(),
            b.getTourTime(),
            b.getTourType(),
            b.getNotes(),
            b.getStatus(),
            b.getCreatedAt()
        );
    }
}
