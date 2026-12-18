package com.lumi.app.modules.cosmetic;

import jakarta.persistence.*;
import java.io.Serializable;
import java.util.*;

@Entity
@Table(name = "companion_equipped_cosmetics")
@IdClass(EquippedCosmeticEntity.EquippedId.class)
public class EquippedCosmeticEntity {
    public static class EquippedId implements Serializable {
        public UUID companionId;
        public CosmeticSlot slot;
        public EquippedId() {}
        public EquippedId(UUID companionId, CosmeticSlot slot) { this.companionId = companionId; this.slot = slot; }
        @Override public boolean equals(Object o) {
            if (this == o) return true;
            if (!(o instanceof EquippedId that)) return false;
            return Objects.equals(companionId, that.companionId) && slot == that.slot;
        }
        @Override public int hashCode() { return Objects.hash(companionId, slot); }
    }

    @Id @Column(name = "companion_id", nullable = false) private UUID companionId;
    @Id @Enumerated(EnumType.STRING) @Column(name = "slot", nullable = false) private CosmeticSlot slot;
    @Column(name = "cosmetic_definition_id", nullable = false) private UUID cosmeticDefinitionId;

    public UUID getCompanionId() { return companionId; }
    public void setCompanionId(UUID companionId) { this.companionId = companionId; }
    public CosmeticSlot getSlot() { return slot; }
    public void setSlot(CosmeticSlot slot) { this.slot = slot; }
    public UUID getCosmeticDefinitionId() { return cosmeticDefinitionId; }
    public void setCosmeticDefinitionId(UUID cosmeticDefinitionId) { this.cosmeticDefinitionId = cosmeticDefinitionId; }
}