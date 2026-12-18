package com.lumi.app.modules.quest;

import org.springframework.data.jpa.repository.*;
import org.springframework.data.repository.query.Param;
import java.util.*;

public interface QuestDefinitionRepository extends JpaRepository<QuestDefinitionEntity, UUID> {
    @Query("SELECT q FROM QuestDefinitionEntity q WHERE q.active = true AND (q.ownerUserId IS NULL OR q.ownerUserId = :userId)")
    List<QuestDefinitionEntity> findVisibleForUser(@Param("userId") UUID userId);
}