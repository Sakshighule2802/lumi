package com.lumi.app.modules.quest;

import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.*;
import org.springframework.data.repository.query.Param;
import java.util.*;

public interface UserQuestRepository extends JpaRepository<UserQuestEntity, UUID> {
    Optional<UserQuestEntity> findByUserIdAndQuestDefinitionIdAndPeriodKey(UUID userId, UUID defId, String periodKey);
    List<UserQuestEntity> findByUserId(UUID userId);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT uq FROM UserQuestEntity uq WHERE uq.id = :id AND uq.userId = :userId")
    Optional<UserQuestEntity> findByIdAndUserIdForUpdate(@Param("id") UUID id, @Param("userId") UUID userId);
}