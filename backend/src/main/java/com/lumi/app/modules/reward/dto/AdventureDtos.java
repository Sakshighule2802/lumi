package com.lumi.app.modules.reward.dto;

import com.lumi.app.modules.cosmetic.CosmeticSlot;
import java.time.Instant;
import java.util.*;

public final class AdventureDtos {
    private AdventureDtos() {}

    public record RewardSummaryDto(int totalXp, int coinBalance, int level, int xpIntoCurrentLevel, int xpForNextLevel) {}

    public record LedgerEntryDto(UUID id, String sourceType, int xpDelta, int coinDelta, String auditNote, Instant createdAt) {}

    public record AchievementDto(UUID id, String title, String description, String iconKey, boolean unlocked, Instant unlockedAt) {}

    public record CosmeticDto(
        UUID id, CosmeticSlot slot, String name, String speciesCompatibility,
        String assetKey, int coinCost, boolean unlocked, boolean equipped
    ) {}
}