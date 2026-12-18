package com.lumi.app.modules.budget;

import org.springframework.data.jpa.repository.*;
import org.springframework.data.repository.query.Param;
import java.time.LocalDate;
import java.util.*;

public interface BudgetRepository extends JpaRepository<BudgetEntity, UUID> {
    List<BudgetEntity> findByUserIdAndStatusOrderByPeriodStartDesc(UUID userId, BudgetStatus status);
    Optional<BudgetEntity> findByIdAndUserId(UUID id, UUID userId);

    @Query("""
        SELECT COUNT(b) > 0 FROM BudgetEntity b
        WHERE b.userId = :userId AND b.categoryId = :categoryId AND b.status = 'ACTIVE'
          AND (:excludeId IS NULL OR b.id <> :excludeId)
          AND b.periodStart <= :periodEnd AND b.periodEnd >= :periodStart
    """)
    boolean existsOverlappingActiveBudget(
        @Param("userId") UUID userId,
        @Param("categoryId") UUID categoryId,
        @Param("periodStart") LocalDate periodStart,
        @Param("periodEnd") LocalDate periodEnd,
        @Param("excludeId") UUID excludeId
    );
}