package com.lumi.app.modules.habit;

import org.springframework.stereotype.Component;
import java.time.*;
import java.util.*;

@Component
public class HabitStreakCalculator {

    public boolean isScheduledOn(HabitEntity habit, LocalDate date) {
        if (date.isBefore(habit.getStartDate())) return false;
        if (habit.getScheduleType() == HabitScheduleType.DAILY) return true;
        Set<DayOfWeek> allowed = parseWeekdays(habit.getWeekdaysMask());
        return allowed.contains(date.getDayOfWeek());
    }

    public int calculateStreak(HabitEntity habit, Set<LocalDate> completedDates, LocalDate today) {
        if (completedDates.isEmpty() || today.isBefore(habit.getStartDate())) return 0;
        int streak = 0;
        LocalDate cursor = today;

        // If today is scheduled and not yet completed, start streak count from yesterday
        if (isScheduledOn(habit, cursor) && !completedDates.contains(cursor)) {
            cursor = cursor.minusDays(1);
        }

        while (!cursor.isBefore(habit.getStartDate())) {
            if (isScheduledOn(habit, cursor)) {
                if (completedDates.contains(cursor)) {
                    streak++;
                } else {
                    break;
                }
            }
            cursor = cursor.minusDays(1);
        }
        return streak;
    }

    public Set<DayOfWeek> parseWeekdays(String mask) {
        if (mask == null || mask.isBlank()) return Set.of();
        Set<DayOfWeek> result = EnumSet.noneOf(DayOfWeek.class);
        for (String token : mask.split(",")) {
            String t = token.trim().toUpperCase(Locale.ROOT);
            switch (t) {
                case "MON", "MONDAY" -> result.add(DayOfWeek.MONDAY);
                case "TUE", "TUESDAY" -> result.add(DayOfWeek.TUESDAY);
                case "WED", "WEDNESDAY" -> result.add(DayOfWeek.WEDNESDAY);
                case "THU", "THURSDAY" -> result.add(DayOfWeek.THURSDAY);
                case "FRI", "FRIDAY" -> result.add(DayOfWeek.FRIDAY);
                case "SAT", "SATURDAY" -> result.add(DayOfWeek.SATURDAY);
                case "SUN", "SUNDAY" -> result.add(DayOfWeek.SUNDAY);
            }
        }
        return result;
    }
}