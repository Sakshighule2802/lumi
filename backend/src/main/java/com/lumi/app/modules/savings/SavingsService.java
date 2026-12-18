package com.lumi.app.modules.savings;

import com.lumi.app.exception.ApiException;
import com.lumi.app.modules.savings.dto.SavingsDtos.*;
import com.lumi.app.modules.user.UserRepository;
import com.lumi.app.security.CurrentUserProvider;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.math.*;
import java.time.*;
import java.util.*;

@Service
public class SavingsService {
    private final SavingsGoalRepository goalRepo;
    private final SavingsContributionRepository contribRepo;
    private final UserRepository userRepo;
    private final CurrentUserProvider currentUser;

    public SavingsService(SavingsGoalRepository goalRepo, SavingsContributionRepository contribRepo,
            UserRepository userRepo, CurrentUserProvider currentUser) {
        this.goalRepo = goalRepo;
        this.contribRepo = contribRepo;
        this.userRepo = userRepo;
        this.currentUser = currentUser;
    }

    @Transactional(readOnly = true)
    public List<SavingsGoalDto> listGoals() {
        UUID userId = currentUser.getCurrentUserId();
        return goalRepo.findByUserIdOrderByCreatedAtDesc(userId).stream().map(this::toDto).toList();
    }

    @Transactional
    public SavingsGoalDto createGoal(CreateGoalRequest req) {
        UUID userId = currentUser.getCurrentUserId();
        String title = req.title().trim();
        if (title.isEmpty()) throw new ApiException(HttpStatus.BAD_REQUEST, "INVALID_TITLE", "Goal title cannot be blank.");

        SavingsGoalEntity goal = new SavingsGoalEntity();
        goal.setId(UUID.randomUUID());
        goal.setUserId(userId);
        goal.setTitle(title);
        goal.setTargetAmount(req.targetAmount().setScale(2, RoundingMode.UNNECESSARY));
        goal.setTargetDate(req.targetDate());
        goal.setIconTheme((req.iconTheme() == null || req.iconTheme().isBlank()) ? "sprout" : req.iconTheme().trim());
        goal.setStatus(SavingsGoalStatus.ACTIVE);
        goal.setCreatedAt(Instant.now());
        return toDto(goalRepo.save(goal));
    }

    @Transactional
    public SavingsGoalDto addContribution(UUID goalId, AddContributionRequest req) {
        UUID userId = currentUser.getCurrentUserId();
        SavingsGoalEntity goal = goalRepo.findByIdAndUserIdForUpdate(goalId, userId)
            .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "GOAL_NOT_FOUND", "Savings goal not found."));
        if (goal.getStatus() != SavingsGoalStatus.ACTIVE) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "GOAL_NOT_ACTIVE", "Contributions can only be added to active goals.");
        }

        BigDecimal currentSaved = contribRepo.sumByGoalIdAndUserId(goalId, userId).setScale(2, RoundingMode.HALF_UP);
        BigDecimal contribution = req.amount().setScale(2, RoundingMode.UNNECESSARY);
        BigDecimal nextSaved = currentSaved.add(contribution);

        if (nextSaved.compareTo(goal.getTargetAmount()) > 0) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "OVERFUNDING_NOT_ALLOWED", "Contribution exceeds remaining goal target.");
        }

        String tz = userRepo.findById(userId).map(u -> u.getTimezone()).orElse("Asia/Kolkata");
        LocalDate date = req.contributionDate() != null ? req.contributionDate() : LocalDate.now(ZoneId.of(tz));

        SavingsContributionEntity entry = new SavingsContributionEntity();
        entry.setId(UUID.randomUUID());
        entry.setGoalId(goalId);
        entry.setUserId(userId);
        entry.setAmount(contribution);
        entry.setContributionDate(date);
        entry.setNote(req.note() == null || req.note().isBlank() ? null : req.note().trim());
        entry.setCreatedAt(Instant.now());
        contribRepo.save(entry);

        if (nextSaved.compareTo(goal.getTargetAmount()) == 0) {
            goal.setStatus(SavingsGoalStatus.COMPLETED);
            goalRepo.save(goal);
        }
        return toDto(goal);
    }

    @Transactional
    public SavingsGoalDto updateStatus(UUID goalId, SavingsGoalStatus nextStatus) {
        UUID userId = currentUser.getCurrentUserId();
        SavingsGoalEntity goal = goalRepo.findByIdAndUserIdForUpdate(goalId, userId)
            .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "GOAL_NOT_FOUND", "Savings goal not found."));
        BigDecimal saved = contribRepo.sumByGoalIdAndUserId(goalId, userId).setScale(2, RoundingMode.HALF_UP);

        if (nextStatus == SavingsGoalStatus.COMPLETED && saved.compareTo(goal.getTargetAmount()) != 0) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "GOAL_TARGET_NOT_REACHED", "Goal can only be completed when saved amount equals target.");
        }
        goal.setStatus(nextStatus);
        return toDto(goalRepo.save(goal));
    }

    @Transactional(readOnly = true)
    public List<SavingsContributionDto> listContributions(UUID goalId) {
        UUID userId = currentUser.getCurrentUserId();
        goalRepo.findByIdAndUserId(goalId, userId)
            .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "GOAL_NOT_FOUND", "Savings goal not found."));
        return contribRepo.findByGoalIdAndUserIdOrderByContributionDateDescCreatedAtDesc(goalId, userId)
            .stream().map(c -> new SavingsContributionDto(c.getId(), c.getGoalId(), c.getAmount(), c.getContributionDate(), c.getNote(), c.getCreatedAt())).toList();
    }

    private SavingsGoalDto toDto(SavingsGoalEntity g) {
        BigDecimal saved = contribRepo.sumByGoalIdAndUserId(g.getId(), g.getUserId()).setScale(2, RoundingMode.HALF_UP);
        return new SavingsGoalDto(g.getId(), g.getTitle(), g.getTargetAmount(), saved,
            g.getTargetAmount().subtract(saved), g.getTargetDate(), g.getIconTheme(), g.getStatus(), "INR", g.getCreatedAt());
    }
}