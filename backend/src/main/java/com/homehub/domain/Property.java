package com.homehub.domain;

import jakarta.persistence.CollectionTable;
import jakarta.persistence.Column;
import jakarta.persistence.ElementCollection;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.PrePersist;
import jakarta.persistence.Table;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "properties")
public class Property {

    @Id
    @Column(length = 80)
    private String id;

    @Column(nullable = false, length = 180)
    private String title;

    @Column(length = 240)
    private String tagline;

    @Column(nullable = false, precision = 15, scale = 2)
    private BigDecimal price;

    @Column(nullable = false, length = 220)
    private String location;

    @Column(nullable = false, length = 80)
    private String city;

    @Column(length = 100)
    private String neighborhood;

    @Column(nullable = false, length = 60)
    private String propertyType;

    private int beds;
    private double baths;
    private int sqft;

    @Column(length = 60)
    private String lotSize;

    private int yearBuilt;

    @Column(nullable = false, length = 30)
    private String status = "Active";

    @Column(length = 40)
    private String badge;

    private boolean featured;

    private double rating;

    @Column(length = 500)
    private String mainImage;

    @ElementCollection(fetch = FetchType.EAGER)
    @CollectionTable(name = "property_gallery", joinColumns = @JoinColumn(name = "property_id"))
    @Column(name = "image_url", length = 500)
    private List<String> gallery = new ArrayList<>();

    @Column(length = 2000)
    private String description;

    @ElementCollection(fetch = FetchType.EAGER)
    @CollectionTable(name = "property_highlights", joinColumns = @JoinColumn(name = "property_id"))
    @Column(name = "highlight", length = 400)
    private List<String> highlights = new ArrayList<>();

    @ElementCollection(fetch = FetchType.EAGER)
    @CollectionTable(name = "property_amenities", joinColumns = @JoinColumn(name = "property_id"))
    @Column(name = "amenity", length = 120)
    private List<String> amenities = new ArrayList<>();

    @Column(length = 80)
    private String advisorId;

    private boolean digitalTwinAvailable;

    @Column(length = 120)
    private String energyEfficiency;

    @Column(length = 80)
    private String solarOutput;

    @Column(length = 80)
    private String hvacStatus;

    @Column(length = 80)
    private String securityZones;

    private Double latitude;
    private Double longitude;

    @ElementCollection(fetch = FetchType.EAGER)
    @CollectionTable(name = "property_nearby", joinColumns = @JoinColumn(name = "property_id"))
    @Column(name = "nearby_place", length = 200)
    private List<String> nearbyPlaces = new ArrayList<>();

    @Column(nullable = false, updatable = false)
    private Instant createdAt;

    @PrePersist
    void onCreate() {
        if (this.createdAt == null) {
            this.createdAt = Instant.now();
        }
        if (this.status == null || this.status.isBlank()) {
            this.status = "Active";
        }
    }

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }
    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }
    public String getTagline() { return tagline; }
    public void setTagline(String tagline) { this.tagline = tagline; }
    public BigDecimal getPrice() { return price; }
    public void setPrice(BigDecimal price) { this.price = price; }
    public String getLocation() { return location; }
    public void setLocation(String location) { this.location = location; }
    public String getCity() { return city; }
    public void setCity(String city) { this.city = city; }
    public String getNeighborhood() { return neighborhood; }
    public void setNeighborhood(String neighborhood) { this.neighborhood = neighborhood; }
    public String getPropertyType() { return propertyType; }
    public void setPropertyType(String propertyType) { this.propertyType = propertyType; }
    public int getBeds() { return beds; }
    public void setBeds(int beds) { this.beds = beds; }
    public double getBaths() { return baths; }
    public void setBaths(double baths) { this.baths = baths; }
    public int getSqft() { return sqft; }
    public void setSqft(int sqft) { this.sqft = sqft; }
    public String getLotSize() { return lotSize; }
    public void setLotSize(String lotSize) { this.lotSize = lotSize; }
    public int getYearBuilt() { return yearBuilt; }
    public void setYearBuilt(int yearBuilt) { this.yearBuilt = yearBuilt; }
    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
    public String getBadge() { return badge; }
    public void setBadge(String badge) { this.badge = badge; }
    public boolean isFeatured() { return featured; }
    public void setFeatured(boolean featured) { this.featured = featured; }
    public double getRating() { return rating; }
    public void setRating(double rating) { this.rating = rating; }
    public String getMainImage() { return mainImage; }
    public void setMainImage(String mainImage) { this.mainImage = mainImage; }
    public List<String> getGallery() { return gallery; }
    public void setGallery(List<String> gallery) { this.gallery = gallery; }
    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }
    public List<String> getHighlights() { return highlights; }
    public void setHighlights(List<String> highlights) { this.highlights = highlights; }
    public List<String> getAmenities() { return amenities; }
    public void setAmenities(List<String> amenities) { this.amenities = amenities; }
    public String getAdvisorId() { return advisorId; }
    public void setAdvisorId(String advisorId) { this.advisorId = advisorId; }
    public boolean isDigitalTwinAvailable() { return digitalTwinAvailable; }
    public void setDigitalTwinAvailable(boolean digitalTwinAvailable) { this.digitalTwinAvailable = digitalTwinAvailable; }
    public String getEnergyEfficiency() { return energyEfficiency; }
    public void setEnergyEfficiency(String energyEfficiency) { this.energyEfficiency = energyEfficiency; }
    public String getSolarOutput() { return solarOutput; }
    public void setSolarOutput(String solarOutput) { this.solarOutput = solarOutput; }
    public String getHvacStatus() { return hvacStatus; }
    public void setHvacStatus(String hvacStatus) { this.hvacStatus = hvacStatus; }
    public String getSecurityZones() { return securityZones; }
    public void setSecurityZones(String securityZones) { this.securityZones = securityZones; }
    public Double getLatitude() { return latitude; }
    public void setLatitude(Double latitude) { this.latitude = latitude; }
    public Double getLongitude() { return longitude; }
    public void setLongitude(Double longitude) { this.longitude = longitude; }
    public List<String> getNearbyPlaces() { return nearbyPlaces; }
    public void setNearbyPlaces(List<String> nearbyPlaces) { this.nearbyPlaces = nearbyPlaces; }
    public Instant getCreatedAt() { return createdAt; }
    public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }
}
