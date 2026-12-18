package com.lumi.app.modules.habit;

import jakarta.persistence.*;
import java.time.*;
import java.util.UUID;

@Entity
@Table(name = "habits")
public class HabitEntity {
    @Id private UUID id;
    @Column(name = "user_id", nullable = false) private UUID userId;
    @Column(name = "title", nullable = false, length = 80) private String title;
    @Column(name = "description", length = 255) private String description;
    @Enumerated(EnumType.STRING) @Column(name = "schedule_type", nullable = false, length = 20) private HabitScheduleType scheduleType;
    @Column(name = "weekdays_mask", length = 27) private String weekdaysMask;
    @Column(name = "start_date", nullable = false) private LocalDate startDate;
    @Column(name = "reminder_time") private LocalTime reminderTime;
    @Column(name = "active", nullable = false) private boolean active;
    @Column(name = "created_at", nullable = false) private Instant createdAt;

    public UUID getId() { return id; }
    public void setId(UUID id) { this.id = id; }
    public UUID getUserId() { return userId; }
    public void setUserId(UUID userId) { this.userId = userId; }
    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }
    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }
    public HabitScheduleType getScheduleType() { return scheduleType; }
    public void setScheduleType(HabitScheduleType scheduleType) { this.scheduleType = scheduleType; }
    public String getWeekdaysMask() { return weekdaysMask; }
    public void setWeekdaysMask(String weekdaysMask) { this.weekdaysMask = weekdaysMask; }
    public LocalDate getStartDate() { return startDate; }
    public void setStartDate(LocalDate startDate) { this.startDate = startDate; }
    public LocalTime getReminderTime() { return reminderTime; }
    public void setReminderTime(LocalTime reminderTime) { this.reminderTime = reminderTime; }
    public boolean isActive() { return active; }
    public void setActive(boolean active) { this.active = active; }
    public Instant getCreatedAt() { return createdAt; }
    public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }
}