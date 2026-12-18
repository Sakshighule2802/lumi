package com.lumi.app.modules.achievement;

import org.springframework.data.jpa.repository.JpaRepository;
import java.util.*;

public interface AchievementRepositories extends JpaRepository<UserAchievementEntity, UUID> {
    List<UserAchievementEntity> findByUserId(UUID userId);
    boolean existsByUserIdAndAchievementDefinitionId(UUID userId, UUID defId);
}