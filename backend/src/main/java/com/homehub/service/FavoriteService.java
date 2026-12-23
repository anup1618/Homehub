package com.homehub.service;

import com.homehub.domain.SavedProperty;
import com.homehub.repository.SavedPropertyRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class FavoriteService {

    private final SavedPropertyRepository savedPropertyRepository;

    public FavoriteService(SavedPropertyRepository savedPropertyRepository) {
        this.savedPropertyRepository = savedPropertyRepository;
    }

    @Transactional(readOnly = true)
    public List<String> listPropertyIds(String clientKey) {
        return savedPropertyRepository.findByClientKeyOrderByCreatedAtDesc(normalize(clientKey))
            .stream()
            .map(SavedProperty::getPropertyId)
            .toList();
    }

    @Transactional
    public List<String> add(String clientKey, String propertyId) {
        String key = normalize(clientKey);
        if (savedPropertyRepository.findByClientKeyAndPropertyId(key, propertyId).isEmpty()) {
            SavedProperty row = new SavedProperty();
            row.setClientKey(key);
            row.setPropertyId(propertyId);
            savedPropertyRepository.save(row);
        }
        return listPropertyIds(key);
    }

    @Transactional
    public List<String> remove(String clientKey, String propertyId) {
        String key = normalize(clientKey);
        savedPropertyRepository.deleteByClientKeyAndPropertyId(key, propertyId);
        return listPropertyIds(key);
    }

    private String normalize(String clientKey) {
        if (clientKey == null || clientKey.isBlank()) {
            return "guest-default";
        }
        return clientKey.trim().substring(0, Math.min(clientKey.trim().length(), 120));
    }
}
