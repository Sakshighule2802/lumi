package com.lumi.app.modules.achievement;

import org.springframework.data.jpa.repository.JpaRepository;
import java.util.*;

public interface AchievementDefinitionRepository extends JpaRepository<AchievementDefinitionEntity, UUID> {
    List<AchievementDefinitionEntity> findByActiveTrueOrderByTitleAsc();
}