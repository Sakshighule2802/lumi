package com.lumi.app.modules.habit;

import org.springframework.data.jpa.repository.JpaRepository;
import java.util.*;

public interface HabitRepository extends JpaRepository<HabitEntity, UUID> {
    List<HabitEntity> findByUserIdOrderByActiveDescCreatedAtDesc(UUID userId);
    Optional<HabitEntity> findByIdAndUserId(UUID id, UUID userId);
}