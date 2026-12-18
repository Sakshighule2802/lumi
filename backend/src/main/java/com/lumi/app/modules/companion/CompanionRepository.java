package com.lumi.app.modules.companion;

import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;
import java.util.UUID;

public interface CompanionRepository extends JpaRepository<CompanionEntity, UUID> {
    Optional<CompanionEntity> findByUserId(UUID userId);
}