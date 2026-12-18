package com.lumi.app.modules.reward;

import org.springframework.data.jpa.repository.*;
import org.springframework.data.repository.query.Param;
import java.util.*;

public interface RewardLedgerRepository extends JpaRepository<RewardLedgerEntity, UUID> {
    List<RewardLedgerEntity> findTop30ByUserIdOrderByCreatedAtDesc(UUID userId);
    boolean existsByIdempotencyKey(String idempotencyKey);

    @Query("SELECT COALESCE(SUM(r.xpDelta), 0) FROM RewardLedgerEntity r WHERE r.userId = :userId")
    int sumXpByUserId(@Param("userId") UUID userId);

    @Query("SELECT COALESCE(SUM(r.coinDelta), 0) FROM RewardLedgerEntity r WHERE r.userId = :userId")
    int sumCoinsByUserId(@Param("userId") UUID userId);
}