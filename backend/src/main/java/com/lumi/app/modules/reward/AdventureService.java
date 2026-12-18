package com.lumi.app.modules.reward;

import com.lumi.app.exception.ApiException;
import com.lumi.app.modules.achievement.*;
import com.lumi.app.modules.companion.*;
import com.lumi.app.modules.cosmetic.*;
import com.lumi.app.modules.habit.HabitService;
import com.lumi.app.modules.quest.*;
import com.lumi.app.modules.quest.QuestEnums.UserQuestStatus;
import com.lumi.app.modules.reward.dto.AdventureDtos.*;
import com.lumi.app.modules.user.UserRepository;
import com.lumi.app.security.CurrentUserProvider;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.time.Instant;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class AdventureService {
    private final RewardLedgerRepository ledgerRepo;
    private final AchievementDefinitionRepository achDefRepo;
    private final AchievementRepositories userAchRepo;
    private final CosmeticRepositories cosDefRepo;
    private final UserCosmeticRepository userCosRepo;
    private final EquippedCosmeticRepository equippedRepo;
    private final CompanionRepository companionRepo;
    private final UserQuestRepository uqRepo;
    private final HabitService habitService;
    private final UserRepository userRepo;
    private final CurrentUserProvider currentUser;

    public AdventureService(RewardLedgerRepository ledgerRepo, AchievementDefinitionRepository achDefRepo,
            AchievementRepositories userAchRepo, CosmeticRepositories cosDefRepo,
            UserCosmeticRepository userCosRepo, EquippedCosmeticRepository equippedRepo,
            CompanionRepository companionRepo, UserQuestRepository uqRepo,
            HabitService habitService, UserRepository userRepo, CurrentUserProvider currentUser) {
        this.ledgerRepo = ledgerRepo;
        this.achDefRepo = achDefRepo;
        this.userAchRepo = userAchRepo;
        this.cosDefRepo = cosDefRepo;
        this.userCosRepo = userCosRepo;
        this.equippedRepo = equippedRepo;
        this.companionRepo = companionRepo;
        this.uqRepo = uqRepo;
        this.habitService = habitService;
        this.userRepo = userRepo;
        this.currentUser = currentUser;
    }

    @Transactional(readOnly = true)
    public RewardSummaryDto getRewardSummary() {
        UUID userId = currentUser.getCurrentUserId();
        int xp = ledgerRepo.sumXpByUserId(userId);
        int coins = ledgerRepo.sumCoinsByUserId(userId);
        int level = (xp / 100) + 1;
        return new RewardSummaryDto(xp, coins, level, xp % 100, 100);
    }

    @Transactional(readOnly = true)
    public List<LedgerEntryDto> getRecentLedger() {
        UUID userId = currentUser.getCurrentUserId();
        return ledgerRepo.findTop30ByUserIdOrderByCreatedAtDesc(userId).stream()
            .map(e -> new LedgerEntryDto(e.getId(), e.getSourceType(), e.getXpDelta(), e.getCoinDelta(), e.getAuditNote(), e.getCreatedAt())).toList();
    }

    @Transactional
    public List<AchievementDto> evaluateAndListAchievements() {
        UUID userId = currentUser.getCurrentUserId();
        int xp = ledgerRepo.sumXpByUserId(userId);
        long completedQuests = uqRepo.findByUserId(userId).stream().filter(q -> q.getStatus() == UserQuestStatus.COMPLETED).count();
        int maxStreak = habitService.listHabits().stream().mapToInt(h -> h.currentStreak()).max().orElse(0);

        Map<UUID, Instant> unlockedMap = userAchRepo.findByUserId(userId).stream()
            .collect(Collectors.toMap(UserAchievementEntity::getAchievementDefinitionId, UserAchievementEntity::getUnlockedAt));

        List<AchievementDto> list = new ArrayList<>();
        for (AchievementDefinitionEntity def : achDefRepo.findByActiveTrueOrderByTitleAsc()) {
            Instant unlockedAt = unlockedMap.get(def.getId());
            if (unlockedAt == null && isAchievementMet(def, xp, completedQuests, maxStreak)) {
                unlockedAt = Instant.now();
                UserAchievementEntity ua = new UserAchievementEntity();
                ua.setId(UUID.randomUUID());
                ua.setUserId(userId);
                ua.setAchievementDefinitionId(def.getId());
                ua.setUnlockedAt(unlockedAt);
                userAchRepo.save(ua);
            }
            list.add(new AchievementDto(def.getId(), def.getTitle(), def.getDescription(), def.getIconKey(), unlockedAt != null, unlockedAt));
        }
        return list;
    }

    @Transactional(readOnly = true)
    public List<CosmeticDto> listCosmetics() {
        UUID userId = currentUser.getCurrentUserId();
        Set<UUID> owned = userCosRepo.findByUserId(userId).stream().map(UserCosmeticEntity::getCosmeticDefinitionId).collect(Collectors.toSet());
        Set<UUID> equipped = companionRepo.findByUserId(userId)
            .map(c -> equippedRepo.findByCompanionId(c.getId()).stream().map(EquippedCosmeticEntity::getCosmeticDefinitionId).collect(Collectors.toSet()))
            .orElse(Set.of());
        return cosDefRepo.findByActiveTrueOrderByCoinCostAscNameAsc().stream()
            .map(d -> new CosmeticDto(d.getId(), d.getSlot(), d.getName(), d.getSpeciesCompatibility(), d.getAssetKey(), d.getCoinCost(), owned.contains(d.getId()), equipped.contains(d.getId()))).toList();
    }

    @Transactional
    public CosmeticDto unlockCosmetic(UUID cosmeticId) {
        UUID userId = currentUser.getCurrentUserId();
        userRepo.findByIdForUpdate(userId).orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "USER_NOT_FOUND", "User not found."));
        CosmeticDefinitionEntity def = cosDefRepo.findById(cosmeticId).filter(CosmeticDefinitionEntity::isActive)
            .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "COSMETIC_NOT_FOUND", "Cosmetic item not found."));
        if (userCosRepo.existsByUserIdAndCosmeticDefinitionId(userId, cosmeticId)) {
            throw new ApiException(HttpStatus.CONFLICT, "COSMETIC_ALREADY_UNLOCKED", "You already own this item.");
        }
        int balance = ledgerRepo.sumCoinsByUserId(userId);
        if (balance < def.getCoinCost()) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "INSUFFICIENT_COINS", "Not enough coins to unlock this item.");
        }

        Instant now = Instant.now();
        RewardLedgerEntity spend = new RewardLedgerEntity();
        spend.setId(UUID.randomUUID());
        spend.setUserId(userId);
        spend.setSourceType("COSMETIC_UNLOCK");
        spend.setSourceId(cosmeticId);
        spend.setXpDelta(0);
        spend.setCoinDelta(-def.getCoinCost());
        spend.setIdempotencyKey("COSMETIC:" + userId + ":" + cosmeticId);
        spend.setAuditNote("Unlocked cosmetic: " + def.getName());
        spend.setCreatedAt(now);
        ledgerRepo.save(spend);

        UserCosmeticEntity uc = new UserCosmeticEntity();
        uc.setId(UUID.randomUUID());
        uc.setUserId(userId);
        uc.setCosmeticDefinitionId(cosmeticId);
        uc.setUnlockedAt(now);
        userCosRepo.save(uc);

        return new CosmeticDto(def.getId(), def.getSlot(), def.getName(), def.getSpeciesCompatibility(), def.getAssetKey(), def.getCoinCost(), true, false);
    }

    @Transactional
    public void equipCosmetic(CosmeticSlot slot, UUID cosmeticId) {
        UUID userId = currentUser.getCurrentUserId();
        CompanionEntity comp = companionRepo.findByUserId(userId)
            .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "COMPANION_NOT_FOUND", "Create a companion first."));
        CosmeticDefinitionEntity def = cosDefRepo.findById(cosmeticId)
            .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "COSMETIC_NOT_FOUND", "Cosmetic not found."));
        if (def.getSlot() != slot) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "SLOT_MISMATCH", "Item does not fit this slot.");
        }
        if (!userCosRepo.existsByUserIdAndCosmeticDefinitionId(userId, cosmeticId)) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "COSMETIC_NOT_OWNED", "Unlock this item before equipping it.");
        }
        EquippedCosmeticEntity eq = new EquippedCosmeticEntity();
        eq.setCompanionId(comp.getId());
        eq.setSlot(slot);
        eq.setCosmeticDefinitionId(cosmeticId);
        equippedRepo.save(eq);
    }

    private boolean isAchievementMet(AchievementDefinitionEntity def, int xp, long quests, int maxStreak) {
        return switch (def.getCriteriaType()) {
            case "QUESTS_COMPLETED" -> quests >= def.getCriteriaValue();
            case "MAX_HABIT_STREAK" -> maxStreak >= def.getCriteriaValue();
            case "TOTAL_XP" -> xp >= def.getCriteriaValue();
            default -> false;
        };
    }
}