package com.homehub.domain;

import jakarta.persistence.CollectionTable;
import jakarta.persistence.Column;
import jakarta.persistence.ElementCollection;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.Table;

import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "advisors")
public class Advisor {

    @Id
    @Column(length = 80)
    private String id;

    @Column(nullable = false, length = 120)
    private String name;

    @Column(nullable = false, length = 140)
    private String title;

    @Column(length = 160)
    private String territory;

    @Column(length = 60)
    private String experience;

    @Column(length = 60)
    private String totalSales;

    @Column(length = 500)
    private String image;

    @Column(length = 1200)
    private String bio;

    @ElementCollection(fetch = FetchType.EAGER)
    @CollectionTable(name = "advisor_specialties", joinColumns = @JoinColumn(name = "advisor_id"))
    @Column(name = "specialty", length = 120)
    private List<String> specialties = new ArrayList<>();

    @Column(length = 40)
    private String phone;

    @Column(length = 160)
    private String email;

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }
    public String getTerritory() { return territory; }
    public void setTerritory(String territory) { this.territory = territory; }
    public String getExperience() { return experience; }
    public void setExperience(String experience) { this.experience = experience; }
    public String getTotalSales() { return totalSales; }
    public void setTotalSales(String totalSales) { this.totalSales = totalSales; }
    public String getImage() { return image; }
    public void setImage(String image) { this.image = image; }
    public String getBio() { return bio; }
    public void setBio(String bio) { this.bio = bio; }
    public List<String> getSpecialties() { return specialties; }
    public void setSpecialties(List<String> specialties) { this.specialties = specialties; }
    public String getPhone() { return phone; }
    public void setPhone(String phone) { this.phone = phone; }
    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }
}
