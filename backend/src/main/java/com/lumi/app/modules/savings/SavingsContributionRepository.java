package com.lumi.app.modules.savings;

import org.springframework.data.jpa.repository.*;
import org.springframework.data.repository.query.Param;
import java.math.BigDecimal;
import java.util.*;

public interface SavingsContributionRepository extends JpaRepository<SavingsContributionEntity, UUID> {
    List<SavingsContributionEntity> findByGoalIdAndUserIdOrderByContributionDateDescCreatedAtDesc(UUID goalId, UUID userId);

    @Query("SELECT COALESCE(SUM(c.amount), 0) FROM SavingsContributionEntity c WHERE c.goalId = :goalId AND c.userId = :userId")
    BigDecimal sumByGoalIdAndUserId(@Param("goalId") UUID goalId, @Param("userId") UUID userId);
}