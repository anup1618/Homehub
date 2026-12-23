package com.homehub;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;

import java.time.LocalDate;

import static org.hamcrest.Matchers.greaterThan;
import static org.hamcrest.Matchers.greaterThanOrEqualTo;
import static org.hamcrest.Matchers.hasSize;
import static org.hamcrest.Matchers.is;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class HomeHubApiTests {

    @Autowired
    private MockMvc mockMvc;

    @Test
    void healthEndpointReportsJavaSpringBootAndSecurityHeaders() throws Exception {
        mockMvc.perform(get("/api/health"))
            .andExpect(status().isOk())
            .andExpect(header().string("X-Content-Type-Options", "nosniff"))
            .andExpect(header().string("X-Frame-Options", "SAMEORIGIN"))
            .andExpect(jsonPath("$.status", is("healthy")))
            .andExpect(jsonPath("$.framework", is("Spring Boot")));
    }

    @Test
    void seededPropertiesCanBeListedAndFiltered() throws Exception {
        mockMvc.perform(get("/api/properties"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$", hasSize(greaterThanOrEqualTo(6))));

        mockMvc.perform(get("/api/properties").param("type", "Penthouse"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$[0].type", is("Penthouse")));
    }

    @Test
    void creatingListingValidatesFieldsAndPersists() throws Exception {
        mockMvc.perform(post("/api/properties")
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"title\":\"\",\"price\":100}"))
            .andExpect(status().isBadRequest())
            .andExpect(jsonPath("$.error", is("Validation Failed")));

        String payload = """
            {
              "title": "880 Coldwater Canyon House",
              "price": 9250000,
              "location": "880 Coldwater Canyon, Beverly Hills, CA",
              "city": "Los Angeles",
              "type": "Villa",
              "beds": 5,
              "baths": 6,
              "sqft": 6400,
              "yearBuilt": 2024
            }
            """;

        mockMvc.perform(post("/api/properties")
                .contentType(MediaType.APPLICATION_JSON)
                .content(payload))
            .andExpect(status().isCreated())
            .andExpect(jsonPath("$.title", is("880 Coldwater Canyon House")))
            .andExpect(jsonPath("$.priceFormatted", is("$9,250,000")));
    }

    @Test
    void valuationUsesComparableInventory() throws Exception {
        String payload = """
            {
              "city": "Los Angeles",
              "type": "Villa",
              "sqft": 8000,
              "amenityCount": 4,
              "yearBuilt": 2024
            }
            """;

        mockMvc.perform(post("/api/valuations/estimate")
                .contentType(MediaType.APPLICATION_JSON)
                .content(payload))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.estimatedValue", greaterThan(1_000_000)))
            .andExpect(jsonPath("$.comparableCount", greaterThan(0)));
    }

    @Test
    void tourBookingAndFavoritesPersist() throws Exception {
        String tomorrow = LocalDate.now().plusDays(1).toString();
        String tourJson = """
            {
              "propertyId": "prop-bel-air-1240",
              "fullName": "Jordan Ellis",
              "email": "jordan.ellis@example.com",
              "tourDate": "%s",
              "tourTime": "14:00",
              "tourType": "Private In-Person Showing"
            }
            """.formatted(tomorrow);

        mockMvc.perform(post("/api/tours")
                .contentType(MediaType.APPLICATION_JSON)
                .content(tourJson))
            .andExpect(status().isCreated())
            .andExpect(jsonPath("$.status", is("confirmed")));

        mockMvc.perform(get("/api/tours").param("email", "jordan.ellis@example.com"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$[0].fullName", is("Jordan Ellis")));

        mockMvc.perform(post("/api/favorites/prop-bel-air-1240")
                .header("X-Client-Key", "test-client-1"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$[0]", is("prop-bel-air-1240")));

        mockMvc.perform(delete("/api/favorites/prop-bel-air-1240")
                .header("X-Client-Key", "test-client-1"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$", hasSize(0)));
    }

    @Test
    void chatAdvisorRecommendsMatchingProperties() throws Exception {
        String body = """
            {
              "message": "Waterfront home in Miami under 15 million"
            }
            """;

        mockMvc.perform(post("/api/chat/recommend")
                .contentType(MediaType.APPLICATION_JSON)
                .content(body))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.recommendations[0].city", is("Miami")))
            .andExpect(jsonPath("$.recommendations[0].matchScore", greaterThan(70)));
    }
}
