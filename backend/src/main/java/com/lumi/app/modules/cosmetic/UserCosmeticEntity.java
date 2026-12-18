package com.lumi.app.modules.cosmetic;

import jakarta.persistence.*;
import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "user_cosmetics")
public class UserCosmeticEntity {
    @Id private UUID id;
    @Column(name = "user_id", nullable = false) private UUID userId;
    @Column(name = "cosmetic_definition_id", nullable = false) private UUID cosmeticDefinitionId;
    @Column(name = "unlocked_at", nullable = false) private Instant unlockedAt;

    public UUID getId() { return id; }
    public void setId(UUID id) { this.id = id; }
    public UUID getUserId() { return userId; }
    public void setUserId(UUID userId) { this.userId = userId; }
    public UUID getCosmeticDefinitionId() { return cosmeticDefinitionId; }
    public void setCosmeticDefinitionId(UUID cosmeticDefinitionId) { this.cosmeticDefinitionId = cosmeticDefinitionId; }
    public Instant getUnlockedAt() { return unlockedAt; }
    public void setUnlockedAt(Instant unlockedAt) { this.unlockedAt = unlockedAt; }
}