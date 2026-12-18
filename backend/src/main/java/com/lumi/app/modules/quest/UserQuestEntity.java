package com.lumi.app.modules.quest;

import com.lumi.app.modules.quest.QuestEnums.UserQuestStatus;
import jakarta.persistence.*;
import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "user_quests")
public class UserQuestEntity {
    @Id private UUID id;
    @Column(name = "user_id", nullable = false) private UUID userId;
    @Column(name = "quest_definition_id", nullable = false) private UUID questDefinitionId;
    @Column(name = "period_key", nullable = false, length = 20) private String periodKey;
    @Enumerated(EnumType.STRING) @Column(name = "status", nullable = false, length = 15) private UserQuestStatus status;
    @Column(name = "completed_at") private Instant completedAt;

    public UUID getId() { return id; }
    public void setId(UUID id) { this.id = id; }
    public UUID getUserId() { return userId; }
    public void setUserId(UUID userId) { this.userId = userId; }
    public UUID getQuestDefinitionId() { return questDefinitionId; }
    public void setQuestDefinitionId(UUID questDefinitionId) { this.questDefinitionId = questDefinitionId; }
    public String getPeriodKey() { return periodKey; }
    public void setPeriodKey(String periodKey) { this.periodKey = periodKey; }
    public UserQuestStatus getStatus() { return status; }
    public void setStatus(UserQuestStatus status) { this.status = status; }
    public Instant getCompletedAt() { return completedAt; }
    public void setCompletedAt(Instant completedAt) { this.completedAt = completedAt; }
}