package com.homehub.web;

import com.homehub.service.FavoriteService;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/favorites")
public class FavoriteController {

    private final FavoriteService favoriteService;

    public FavoriteController(FavoriteService favoriteService) {
        this.favoriteService = favoriteService;
    }

    @GetMapping
    public List<String> list(@RequestHeader(value = "X-Client-Key", required = false) String clientKey) {
        return favoriteService.listPropertyIds(clientKey);
    }

    @PostMapping("/{propertyId}")
    public List<String> add(
        @RequestHeader(value = "X-Client-Key", required = false) String clientKey,
        @PathVariable String propertyId
    ) {
        return favoriteService.add(clientKey, propertyId);
    }

    @DeleteMapping("/{propertyId}")
    public List<String> remove(
        @RequestHeader(value = "X-Client-Key", required = false) String clientKey,
        @PathVariable String propertyId
    ) {
        return favoriteService.remove(clientKey, propertyId);
    }
}
