package com.lumi.app.modules.habit;

import jakarta.persistence.*;
import java.time.*;
import java.util.UUID;

@Entity
@Table(name = "habit_completions")
public class HabitCompletionEntity {
    @Id private UUID id;
    @Column(name = "habit_id", nullable = false) private UUID habitId;
    @Column(name = "user_id", nullable = false) private UUID userId;
    @Column(name = "local_completion_date", nullable = false) private LocalDate localCompletionDate;
    @Column(name = "created_at", nullable = false) private Instant createdAt;

    public UUID getId() { return id; }
    public void setId(UUID id) { this.id = id; }
    public UUID getHabitId() { return habitId; }
    public void setHabitId(UUID habitId) { this.habitId = habitId; }
    public UUID getUserId() { return userId; }
    public void setUserId(UUID userId) { this.userId = userId; }
    public LocalDate getLocalCompletionDate() { return localCompletionDate; }
    public void setLocalCompletionDate(LocalDate localCompletionDate) { this.localCompletionDate = localCompletionDate; }
    public Instant getCreatedAt() { return createdAt; }
    public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }
}