package com.homehub.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.FutureOrPresent;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.time.Instant;
import java.time.LocalDate;

public final class TourDtos {

    private TourDtos() {}

    public record CreateTourRequest(
        @NotBlank(message = "Property ID is required")
        @Size(max = 80)
        String propertyId,

        @Size(max = 180)
        String propertyTitle,

        @NotBlank(message = "Full name is required")
        @Size(max = 120)
        String fullName,

        @NotBlank(message = "Email is required")
        @Email(message = "Please provide a valid email address")
        @Size(max = 180)
        String email,

        @Size(max = 40)
        String phone,

        @NotNull(message = "Preferred tour date is required")
        @FutureOrPresent(message = "Tour date cannot be in the past")
        LocalDate tourDate,

        @NotBlank(message = "Preferred tour time is required")
        @Size(max = 20)
        String tourTime,

        @Size(max = 80)
        String tourType,

        @Size(max = 1000)
        String notes
    ) {}

    public record TourResponse(
        String id,
        String propertyId,
        String propertyTitle,
        String fullName,
        String email,
        String phone,
        LocalDate tourDate,
        String tourTime,
        String tourType,
        String notes,
        String status,
        Instant createdAt
    ) {}
}
