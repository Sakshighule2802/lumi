package com.lumi.app.modules.quest;

import com.lumi.app.exception.ApiException;
import com.lumi.app.modules.habit.HabitCompletionRepository;
import com.lumi.app.modules.quest.QuestEnums.*;
import com.lumi.app.modules.quest.dto.QuestDtos.*;
import com.lumi.app.modules.reward.*;
import com.lumi.app.modules.transaction.TransactionRepository;
import com.lumi.app.modules.user.UserRepository;
import com.lumi.app.security.CurrentUserProvider;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.time.*;
import java.time.temporal.WeekFields;
import java.util.*;

@Service
public class QuestService {
    private final QuestDefinitionRepository defRepo;
    private final UserQuestRepository uqRepo;
    private final RewardLedgerRepository ledgerRepo;
    private final HabitCompletionRepository habitCompRepo;
    private final TransactionRepository txRepo;
    private final UserRepository userRepo;
    private final CurrentUserProvider currentUser;

    public QuestService(QuestDefinitionRepository defRepo, UserQuestRepository uqRepo,
            RewardLedgerRepository ledgerRepo, HabitCompletionRepository habitCompRepo,
            TransactionRepository txRepo, UserRepository userRepo, CurrentUserProvider currentUser) {
        this.defRepo = defRepo;
        this.uqRepo = uqRepo;
        this.ledgerRepo = ledgerRepo;
        this.habitCompRepo = habitCompRepo;
        this.txRepo = txRepo;
        this.userRepo = userRepo;
        this.currentUser = currentUser;
    }

    @Transactional
    public List<QuestInstanceDto> listActiveQuests() {
        UUID userId = currentUser.getCurrentUserId();
        LocalDate today = userToday(userId);
        List<QuestDefinitionEntity> defs = defRepo.findVisibleForUser(userId);
        List<QuestInstanceDto> result = new ArrayList<>();

        for (QuestDefinitionEntity def : defs) {
            String key = periodKeyFor(def.getQuestType(), today);
            UserQuestEntity uq = uqRepo.findByUserIdAndQuestDefinitionIdAndPeriodKey(userId, def.getId(), key)
                .orElseGet(() -> {
                    UserQuestEntity created = new UserQuestEntity();
                    created.setId(UUID.randomUUID());
                    created.setUserId(userId);
                    created.setQuestDefinitionId(def.getId());
                    created.setPeriodKey(key);
                    created.setStatus(UserQuestStatus.ACTIVE);
                    return uqRepo.save(created);
                });
            boolean met = isCriteriaMet(userId, def.getCriteriaType(), today);
            result.add(new QuestInstanceDto(uq.getId(), def.getId(), def.getTitle(), def.getDescription(),
                def.getQuestType(), def.getDifficulty(), def.getCriteriaType(), def.getRewardXp(),
                def.getRewardCoins(), uq.getPeriodKey(), uq.getStatus(), uq.getCompletedAt(), met));
        }
        return result;
    }

    @Transactional
    public QuestInstanceDto createPersonalQuest(CreatePersonalQuestRequest req) {
        UUID userId = currentUser.getCurrentUserId();
        int xp = switch (req.difficulty()) { case EASY -> 20; case MEDIUM -> 45; case HARD -> 80; };
        int coins = switch (req.difficulty()) { case EASY -> 10; case MEDIUM -> 25; case HARD -> 50; };

        QuestDefinitionEntity def = new QuestDefinitionEntity();
        def.setId(UUID.randomUUID());
        def.setStableCode("PERSONAL_" + def.getId());
        def.setOwnerUserId(userId);
        def.setTitle(req.title().trim());
        def.setDescription(req.description().trim());
        def.setQuestType(QuestType.PERSONAL);
        def.setDifficulty(req.difficulty());
        def.setCriteriaType("MANUAL_CHECK");
        def.setRewardXp(xp);
        def.setRewardCoins(coins);
        def.setActive(true);
        defRepo.save(def);

        UserQuestEntity uq = new UserQuestEntity();
        uq.setId(UUID.randomUUID());
        uq.setUserId(userId);
        uq.setQuestDefinitionId(def.getId());
        uq.setPeriodKey("ONCE");
        uq.setStatus(UserQuestStatus.ACTIVE);
        uqRepo.save(uq);

        return new QuestInstanceDto(uq.getId(), def.getId(), def.getTitle(), def.getDescription(),
            def.getQuestType(), def.getDifficulty(), def.getCriteriaType(), def.getRewardXp(),
            def.getRewardCoins(), uq.getPeriodKey(), uq.getStatus(), null, true);
    }

    @Transactional
    public QuestInstanceDto completeQuest(UUID userQuestId) {
        UUID userId = currentUser.getCurrentUserId();
        UserQuestEntity uq = uqRepo.findByIdAndUserIdForUpdate(userQuestId, userId)
            .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "QUEST_NOT_FOUND", "Quest instance not found."));
        if (uq.getStatus() == UserQuestStatus.COMPLETED) {
            throw new ApiException(HttpStatus.CONFLICT, "QUEST_ALREADY_COMPLETED", "Quest has already been completed.");
        }
        QuestDefinitionEntity def = defRepo.findById(uq.getQuestDefinitionId())
            .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "QUEST_DEF_NOT_FOUND", "Quest definition missing."));

        LocalDate today = userToday(userId);
        if (!isCriteriaMet(userId, def.getCriteriaType(), today)) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "QUEST_CRITERIA_NOT_MET", "Quest completion requirements are not met yet.");
        }

        String idempotencyKey = "QUEST:" + userId + ":" + uq.getId();
        if (ledgerRepo.existsByIdempotencyKey(idempotencyKey)) {
            throw new ApiException(HttpStatus.CONFLICT, "DUPLICATE_REWARD_GRANT", "Reward already granted for this quest.");
        }

        Instant now = Instant.now();
        uq.setStatus(UserQuestStatus.COMPLETED);
        uq.setCompletedAt(now);
        uqRepo.save(uq);

        RewardLedgerEntity entry = new RewardLedgerEntity();
        entry.setId(UUID.randomUUID());
        entry.setUserId(userId);
        entry.setSourceType("QUEST_COMPLETE");
        entry.setSourceId(uq.getId());
        entry.setXpDelta(def.getRewardXp());
        entry.setCoinDelta(def.getRewardCoins());
        entry.setIdempotencyKey(idempotencyKey);
        entry.setAuditNote("Completed quest: " + def.getTitle());
        entry.setCreatedAt(now);
        ledgerRepo.save(entry);

        return new QuestInstanceDto(uq.getId(), def.getId(), def.getTitle(), def.getDescription(),
            def.getQuestType(), def.getDifficulty(), def.getCriteriaType(), def.getRewardXp(),
            def.getRewardCoins(), uq.getPeriodKey(), uq.getStatus(), now, true);
    }

    private boolean isCriteriaMet(UUID userId, String criteria, LocalDate today) {
        return switch (criteria) {
            case "COMPLETE_HABIT" -> habitCompRepo.existsByUserIdAndLocalCompletionDate(userId, today);
            case "LOG_3_TRANSACTIONS" -> {
                LocalDate weekStart = today.with(DayOfWeek.MONDAY);
                long count = txRepo.countActiveByDateRange(userId, weekStart, today);
                yield count >= 3;
            }
            default -> true;
        };
    }

    private String periodKeyFor(QuestType type, LocalDate today) {
        return switch (type) {
            case DAILY -> today.toString();
            case WEEKLY -> today.getYear() + "-W" + String.format("%02d", today.get(WeekFields.ISO.weekOfWeekBasedYear()));
            case PERSONAL -> "ONCE";
        };
    }

    private LocalDate userToday(UUID userId) {
        String tz = userRepo.findById(userId).map(u -> u.getTimezone()).orElse("Asia/Kolkata");
        return LocalDate.now(ZoneId.of(tz));
    }
}