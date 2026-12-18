package com.lumi.app.modules.cosmetic;

import org.springframework.data.jpa.repository.JpaRepository;
import java.util.*;

public interface EquippedCosmeticRepository extends JpaRepository<EquippedCosmeticEntity, EquippedCosmeticEntity.EquippedId> {
    List<EquippedCosmeticEntity> findByCompanionId(UUID companionId);
}