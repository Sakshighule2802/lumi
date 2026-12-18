package com.lumi.app.modules.habit;

import org.springframework.data.jpa.repository.JpaRepository;
import java.time.LocalDate;
import java.util.*;

public interface HabitCompletionRepository extends JpaRepository<HabitCompletionEntity, UUID> {
    boolean existsByHabitIdAndLocalCompletionDate(UUID habitId, LocalDate date);
    boolean existsByUserIdAndLocalCompletionDate(UUID userId, LocalDate date);
    List<HabitCompletionEntity> findByHabitIdOrderByLocalCompletionDateDesc(UUID habitId);
}