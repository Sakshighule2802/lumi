package com.lumi.app.modules.cosmetic;

import org.springframework.data.jpa.repository.JpaRepository;
import java.util.*;

public interface UserCosmeticRepository extends JpaRepository<UserCosmeticEntity, UUID> {
    List<UserCosmeticEntity> findByUserId(UUID userId);
    boolean existsByUserIdAndCosmeticDefinitionId(UUID userId, UUID defId);
}