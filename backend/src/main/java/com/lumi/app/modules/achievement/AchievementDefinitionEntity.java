package com.lumi.app.modules.achievement;

import jakarta.persistence.*;
import org.springframework.data.jpa.repository.JpaRepository;
import java.time.Instant;
import java.util.*;

@Entity
@Table(name = "achievement_definitions")
public class AchievementDefinitionEntity {
    @Id private UUID id;
    @Column(name = "stable_code", nullable = false, unique = true) private String stableCode;
    @Column(name = "title", nullable = false) private String title;
    @Column(name = "description", nullable = false) private String description;
    @Column(name = "icon_key", nullable = false) private String iconKey;
    @Column(name = "criteria_type", nullable = false) private String criteriaType;
    @Column(name = "criteria_value", nullable = false) private int criteriaValue;
    @Column(name = "active", nullable = false) private boolean active;

    public UUID getId() { return id; }
    public String getStableCode() { return stableCode; }
    public String getTitle() { return title; }
    public String getDescription() { return description; }
    public String getIconKey() { return iconKey; }
    public String getCriteriaType() { return criteriaType; }
    public int getCriteriaValue() { return criteriaValue; }
    public boolean isActive() { return active; }
}