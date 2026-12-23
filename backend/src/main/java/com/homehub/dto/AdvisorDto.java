package com.homehub.dto;

import java.util.List;

public record AdvisorDto(
    String id,
    String name,
    String title,
    String territory,
    String experience,
    String totalSales,
    String image,
    String bio,
    List<String> specialties,
    String phone,
    String email
) {}
