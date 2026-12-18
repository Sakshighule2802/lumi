package com.lumi.app.modules.habit.dto;

import com.lumi.app.modules.habit.HabitScheduleType;
import jakarta.validation.constraints.*;
import java.time.*;
import java.util.*;

public final class HabitDtos {
    private HabitDtos() {}

    public record CreateHabitRequest(
        @NotBlank(message = "Habit title is required.") @Size(max = 80) String title,
        @Size(max = 255) String description,
        @NotNull HabitScheduleType scheduleType,
        List<String> weekdays,
        LocalDate startDate,
        LocalTime reminderTime
    ) {}

    public record CompleteHabitRequest(LocalDate date) {}

    public record HabitDto(
        UUID id, String title, String description, HabitScheduleType scheduleType,
        List<String> weekdays, LocalDate startDate, LocalTime reminderTime,
        boolean active, boolean completedToday, int currentStreak, int totalCompletions
    ) {}
}