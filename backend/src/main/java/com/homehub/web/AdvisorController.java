package com.homehub.web;

import com.homehub.dto.AdvisorDto;
import com.homehub.repository.AdvisorRepository;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/advisors")
public class AdvisorController {

    private final AdvisorRepository advisorRepository;

    public AdvisorController(AdvisorRepository advisorRepository) {
        this.advisorRepository = advisorRepository;
    }

    @GetMapping
    public List<AdvisorDto> list() {
        return advisorRepository.findAll().stream()
            .map(a -> new AdvisorDto(
                a.getId(),
                a.getName(),
                a.getTitle(),
                a.getTerritory(),
                a.getExperience(),
                a.getTotalSales(),
                a.getImage(),
                a.getBio(),
                List.copyOf(a.getSpecialties()),
                a.getPhone(),
                a.getEmail()
            ))
            .toList();
    }
}
