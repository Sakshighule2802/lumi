package com.lumi.app.modules.quest.dto;

import com.lumi.app.modules.quest.QuestEnums.*;
import jakarta.validation.constraints.*;
import java.time.Instant;
import java.util.UUID;

public final class QuestDtos {
    private QuestDtos() {}

    public record CreatePersonalQuestRequest(
        @NotBlank(message = "Quest title is required.") @Size(max = 100) String title,
        @NotBlank(message = "Quest description is required.") @Size(max = 255) String description,
        @NotNull QuestDifficulty difficulty
    ) {}

    public record QuestInstanceDto(
        UUID userQuestId, UUID questDefinitionId, String title, String description,
        QuestType questType, QuestDifficulty difficulty, String criteriaType,
        int rewardXp, int rewardCoins, String periodKey,
        UserQuestStatus status, Instant completedAt, boolean criteriaMet
    ) {}
}