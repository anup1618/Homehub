package com.homehub.web;

import com.homehub.dto.ValuationDtos.ValuationRequest;
import com.homehub.dto.ValuationDtos.ValuationResponse;
import com.homehub.service.ValuationService;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/valuations")
public class ValuationController {

    private final ValuationService valuationService;

    public ValuationController(ValuationService valuationService) {
        this.valuationService = valuationService;
    }

    @PostMapping("/estimate")
    public ValuationResponse estimate(@Valid @RequestBody ValuationRequest request) {
        return valuationService.estimate(request);
    }
}
