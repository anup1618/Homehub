package com.homehub.web;

import com.homehub.dto.TourDtos.CreateTourRequest;
import com.homehub.dto.TourDtos.TourResponse;
import com.homehub.service.TourBookingService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/tours")
public class TourBookingController {

    private final TourBookingService tourBookingService;

    public TourBookingController(TourBookingService tourBookingService) {
        this.tourBookingService = tourBookingService;
    }

    @GetMapping
    public List<TourResponse> list(@RequestParam(required = false) String email) {
        return tourBookingService.list(email);
    }

    @PostMapping
    public ResponseEntity<TourResponse> create(@Valid @RequestBody CreateTourRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(tourBookingService.create(request));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> cancel(@PathVariable String id) {
        tourBookingService.cancel(id);
        return ResponseEntity.noContent().build();
    }
}
