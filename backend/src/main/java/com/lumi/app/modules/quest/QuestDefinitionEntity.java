package com.lumi.app.modules.quest;

import com.lumi.app.modules.quest.QuestEnums.*;
import jakarta.persistence.*;
import java.util.UUID;

@Entity
@Table(name = "quest_definitions")
public class QuestDefinitionEntity {
    @Id private UUID id;
    @Column(name = "stable_code", nullable = false, unique = true, length = 50) private String stableCode;
    @Column(name = "owner_user_id") private UUID ownerUserId;
    @Column(name = "title", nullable = false, length = 100) private String title;
    @Column(name = "description", nullable = false, length = 255) private String description;
    @Enumerated(EnumType.STRING) @Column(name = "quest_type", nullable = false, length = 15) private QuestType questType;
    @Enumerated(EnumType.STRING) @Column(name = "difficulty", nullable = false, length = 15) private QuestDifficulty difficulty;
    @Column(name = "criteria_type", nullable = false, length = 40) private String criteriaType;
    @Column(name = "reward_xp", nullable = false) private int rewardXp;
    @Column(name = "reward_coins", nullable = false) private int rewardCoins;
    @Column(name = "active", nullable = false) private boolean active;

    public UUID getId() { return id; }
    public void setId(UUID id) { this.id = id; }
    public String getStableCode() { return stableCode; }
    public void setStableCode(String stableCode) { this.stableCode = stableCode; }
    public UUID getOwnerUserId() { return ownerUserId; }
    public void setOwnerUserId(UUID ownerUserId) { this.ownerUserId = ownerUserId; }
    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }
    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }
    public QuestType getQuestType() { return questType; }
    public void setQuestType(QuestType questType) { this.questType = questType; }
    public QuestDifficulty getDifficulty() { return difficulty; }
    public void setDifficulty(QuestDifficulty difficulty) { this.difficulty = difficulty; }
    public String getCriteriaType() { return criteriaType; }
    public void setCriteriaType(String criteriaType) { this.criteriaType = criteriaType; }
    public int getRewardXp() { return rewardXp; }
    public void setRewardXp(int rewardXp) { this.rewardXp = rewardXp; }
    public int getRewardCoins() { return rewardCoins; }
    public void setRewardCoins(int rewardCoins) { this.rewardCoins = rewardCoins; }
    public boolean isActive() { return active; }
    public void setActive(boolean active) { this.active = active; }
}