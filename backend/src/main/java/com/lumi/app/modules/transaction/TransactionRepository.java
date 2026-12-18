package com.lumi.app.modules.transaction;

import com.lumi.app.modules.category.TransactionType;
import org.springframework.data.domain.*;
import org.springframework.data.jpa.repository.*;
import org.springframework.data.repository.query.Param;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.*;

public interface TransactionRepository extends JpaRepository<TransactionEntity, UUID> {
    Optional<TransactionEntity> findByIdAndUserIdAndDeletedAtIsNull(UUID id, UUID userId);

    @Query("""
        SELECT t FROM TransactionEntity t
        WHERE t.userId = :userId AND t.deletedAt IS NULL
          AND (:type IS NULL OR t.type = :type)
          AND (:categoryId IS NULL OR t.categoryId = :categoryId)
          AND (CAST(:startDate AS date) IS NULL OR t.transactionDate >= :startDate)
          AND (CAST(:endDate AS date) IS NULL OR t.transactionDate <= :endDate)
        ORDER BY t.transactionDate DESC, t.createdAt DESC
    """)
    Page<TransactionEntity> searchActive(
        @Param("userId") UUID userId,
        @Param("type") TransactionType type,
        @Param("categoryId") UUID categoryId,
        @Param("startDate") LocalDate startDate,
        @Param("endDate") LocalDate endDate,
        Pageable pageable
    );

    @Query("""
        SELECT COALESCE(SUM(t.amount), 0) FROM TransactionEntity t
        WHERE t.userId = :userId AND t.deletedAt IS NULL
          AND t.type = :type
          AND t.transactionDate BETWEEN :startDate AND :endDate
    """)
    BigDecimal sumActiveByTypeAndDateRange(
        @Param("userId") UUID userId,
        @Param("type") TransactionType type,
        @Param("startDate") LocalDate startDate,
        @Param("endDate") LocalDate endDate
    );

    @Query("""
        SELECT COALESCE(SUM(t.amount), 0) FROM TransactionEntity t
        WHERE t.userId = :userId AND t.deletedAt IS NULL
          AND t.type = com.lumi.app.modules.category.TransactionType.EXPENSE
          AND t.categoryId = :categoryId
          AND t.transactionDate BETWEEN :startDate AND :endDate
    """)
    BigDecimal sumActiveExpensesByCategoryAndDateRange(
        @Param("userId") UUID userId,
        @Param("categoryId") UUID categoryId,
        @Param("startDate") LocalDate startDate,
        @Param("endDate") LocalDate endDate
    );

    @Query("""
        SELECT COUNT(t) FROM TransactionEntity t
        WHERE t.userId = :userId AND t.deletedAt IS NULL
          AND t.transactionDate BETWEEN :startDate AND :endDate
    """)
    long countActiveByDateRange(
        @Param("userId") UUID userId,
        @Param("startDate") LocalDate startDate,
        @Param("endDate") LocalDate endDate
    );
}