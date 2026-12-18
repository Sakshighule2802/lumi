package com.lumi.app.modules.cosmetic;

import jakarta.persistence.*;
import java.util.UUID;

@Entity
@Table(name = "cosmetic_definitions")
public class CosmeticDefinitionEntity {
    @Id private UUID id;
    @Column(name = "stable_code", nullable = false, unique = true) private String stableCode;
    @Enumerated(EnumType.STRING) @Column(name = "slot", nullable = false) private CosmeticSlot slot;
    @Column(name = "name", nullable = false) private String name;
    @Column(name = "species_compatibility", nullable = false) private String speciesCompatibility;
    @Column(name = "asset_key", nullable = false) private String assetKey;
    @Column(name = "coin_cost", nullable = false) private int coinCost;
    @Column(name = "active", nullable = false) private boolean active;

    public UUID getId() { return id; }
    public String getStableCode() { return stableCode; }
    public CosmeticSlot getSlot() { return slot; }
    public String getName() { return name; }
    public String getSpeciesCompatibility() { return speciesCompatibility; }
    public String getAssetKey() { return assetKey; }
    public int getCoinCost() { return coinCost; }
    public boolean isActive() { return active; }
}