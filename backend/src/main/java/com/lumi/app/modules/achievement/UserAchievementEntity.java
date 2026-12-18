package com.lumi.app.modules.achievement;

import jakarta.persistence.*;
import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "user_achievements")
public class UserAchievementEntity {
    @Id private UUID id;
    @Column(name = "user_id", nullable = false) private UUID userId;
    @Column(name = "achievement_definition_id", nullable = false) private UUID achievementDefinitionId;
    @Column(name = "unlocked_at", nullable = false) private Instant unlockedAt;

    public UUID getId() { return id; }
    public void setId(UUID id) { this.id = id; }
    public UUID getUserId() { return userId; }
    public void setUserId(UUID userId) { this.userId = userId; }
    public UUID getAchievementDefinitionId() { return achievementDefinitionId; }
    public void setAchievementDefinitionId(UUID achievementDefinitionId) { this.achievementDefinitionId = achievementDefinitionId; }
    public Instant getUnlockedAt() { return unlockedAt; }
    public void setUnlockedAt(Instant unlockedAt) { this.unlockedAt = unlockedAt; }
}