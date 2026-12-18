package com.lumi.app.modules.category;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.*;

public interface CategoryRepository extends JpaRepository<CategoryEntity, UUID> {
    @Query("SELECT c FROM CategoryEntity c WHERE c.active = true AND (c.ownerUserId IS NULL OR c.ownerUserId = :userId) ORDER BY c.transactionType, c.name")
    List<CategoryEntity> findVisibleForUser(@Param("userId") UUID userId);

    @Query("SELECT c FROM CategoryEntity c WHERE c.id = :id AND c.active = true AND (c.ownerUserId IS NULL OR c.ownerUserId = :userId)")
    Optional<CategoryEntity> findVisibleByIdForUser(@Param("id") UUID id, @Param("userId") UUID userId);
}