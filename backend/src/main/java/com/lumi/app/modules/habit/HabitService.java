package com.lumi.app.modules.habit;

import com.lumi.app.exception.ApiException;
import com.lumi.app.modules.habit.dto.HabitDtos.*;
import com.lumi.app.modules.user.UserRepository;
import com.lumi.app.security.CurrentUserProvider;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.time.*;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class HabitService {
    private final HabitRepository habitRepo;
    private final HabitCompletionRepository compRepo;
    private final HabitStreakCalculator streakCalc;
    private final UserRepository userRepo;
    private final CurrentUserProvider currentUser;

    public HabitService(HabitRepository habitRepo, HabitCompletionRepository compRepo,
            HabitStreakCalculator streakCalc, UserRepository userRepo, CurrentUserProvider currentUser) {
        this.habitRepo = habitRepo;
        this.compRepo = compRepo;
        this.streakCalc = streakCalc;
        this.userRepo = userRepo;
        this.currentUser = currentUser;
    }

    @Transactional(readOnly = true)
    public List<HabitDto> listHabits() {
        UUID userId = currentUser.getCurrentUserId();
        LocalDate today = userToday(userId);
        return habitRepo.findByUserIdOrderByActiveDescCreatedAtDesc(userId)
            .stream().map(habit -> toDto(habit, today)).toList();
    }

    @Transactional
    public HabitDto createHabit(CreateHabitRequest req) {
        UUID userId = currentUser.getCurrentUserId();
        String title = req.title().trim();
        if (title.isEmpty()) throw new ApiException(HttpStatus.BAD_REQUEST, "INVALID_TITLE", "Habit title cannot be blank.");

        String mask = null;
        if (req.scheduleType() == HabitScheduleType.WEEKDAYS) {
            if (req.weekdays() == null || req.weekdays().isEmpty()) {
                throw new ApiException(HttpStatus.BAD_REQUEST, "WEEKDAYS_REQUIRED", "Select at least one weekday.");
            }
            mask = req.weekdays().stream().map(s -> s.trim().toUpperCase(Locale.ROOT)).distinct().collect(Collectors.joining(","));
            if (streakCalc.parseWeekdays(mask).isEmpty()) {
                throw new ApiException(HttpStatus.BAD_REQUEST, "INVALID_WEEKDAYS", "Invalid weekday codes.");
            }
        }

        LocalDate today = userToday(userId);
        HabitEntity entity = new HabitEntity();
        entity.setId(UUID.randomUUID());
        entity.setUserId(userId);
        entity.setTitle(title);
        entity.setDescription(req.description() == null || req.description().isBlank() ? null : req.description().trim());
        entity.setScheduleType(req.scheduleType());
        entity.setWeekdaysMask(mask);
        entity.setStartDate(req.startDate() != null ? req.startDate() : today);
        entity.setReminderTime(req.reminderTime());
        entity.setActive(true);
        entity.setCreatedAt(Instant.now());
        return toDto(habitRepo.save(entity), today);
    }

    @Transactional
    public HabitDto completeHabit(UUID habitId, LocalDate requestedDate) {
        UUID userId = currentUser.getCurrentUserId();
        HabitEntity habit = habitRepo.findByIdAndUserId(habitId, userId)
            .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "HABIT_NOT_FOUND", "Habit not found."));
        if (!habit.isActive()) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "HABIT_ARCHIVED", "Archived habits cannot be completed.");
        }

        LocalDate today = userToday(userId);
        LocalDate targetDate = requestedDate != null ? requestedDate : today;
        if (targetDate.isAfter(today)) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "FUTURE_COMPLETION_NOT_ALLOWED", "Cannot complete a habit in the future.");
        }
        if (targetDate.isBefore(habit.getStartDate())) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "BEFORE_START_DATE", "Completion date is before habit start date.");
        }
        if (compRepo.existsByHabitIdAndLocalCompletionDate(habitId, targetDate)) {
            throw new ApiException(HttpStatus.CONFLICT, "ALREADY_COMPLETED_TODAY", "Habit is already completed for this date.");
        }

        HabitCompletionEntity comp = new HabitCompletionEntity();
        comp.setId(UUID.randomUUID());
        comp.setHabitId(habitId);
        comp.setUserId(userId);
        comp.setLocalCompletionDate(targetDate);
        comp.setCreatedAt(Instant.now());
        compRepo.save(comp);

        return toDto(habit, today);
    }

    @Transactional
    public HabitDto archiveHabit(UUID habitId) {
        UUID userId = currentUser.getCurrentUserId();
        HabitEntity habit = habitRepo.findByIdAndUserId(habitId, userId)
            .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "HABIT_NOT_FOUND", "Habit not found."));
        habit.setActive(false);
        return toDto(habitRepo.save(habit), userToday(userId));
    }

    private LocalDate userToday(UUID userId) {
        String tz = userRepo.findById(userId).map(u -> u.getTimezone()).orElse("Asia/Kolkata");
        return LocalDate.now(ZoneId.of(tz));
    }

    private HabitDto toDto(HabitEntity habit, LocalDate today) {
        List<HabitCompletionEntity> all = compRepo.findByHabitIdOrderByLocalCompletionDateDesc(habit.getId());
        Set<LocalDate> dates = all.stream().map(HabitCompletionEntity::getLocalCompletionDate).collect(Collectors.toSet());
        int streak = streakCalc.calculateStreak(habit, dates, today);
        List<String> days = habit.getWeekdaysMask() == null ? List.of() : Arrays.asList(habit.getWeekdaysMask().split(","));
        return new HabitDto(habit.getId(), habit.getTitle(), habit.getDescription(), habit.getScheduleType(),
            days, habit.getStartDate(), habit.getReminderTime(), habit.isActive(), dates.contains(today), streak, all.size());
    }
}