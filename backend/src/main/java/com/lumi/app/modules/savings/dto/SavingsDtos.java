package com.lumi.app.modules.savings.dto;

import com.lumi.app.modules.savings.SavingsGoalStatus;
import jakarta.validation.constraints.*;
import java.math.BigDecimal;
import java.time.*;
import java.util.UUID;

public final class SavingsDtos {
    private SavingsDtos() {}

    public record CreateGoalRequest(
        @NotBlank(message = "Goal title is required.")
        @Size(min = 1, max = 80, message = "Title must be between 1 and 80 characters.")
        String title,
        @NotNull(message = "Target amount is required.")
        @DecimalMin(value = "0.01", message = "Target amount must be greater than zero.")
        @DecimalMax(value = "999999999999.99", message = "Target amount exceeds maximum precision.")
        @Digits(integer = 12, fraction = 2, message = "Target amount can have at most 2 decimal places.")
        BigDecimal targetAmount,
        LocalDate targetDate,
        @Size(max = 40) String iconTheme
    ) {}

    public record AddContributionRequest(
        @NotNull(message = "Contribution amount is required.")
        @DecimalMin(value = "0.01", message = "Contribution must be greater than zero.")
        @DecimalMax(value = "999999999999.99", message = "Contribution exceeds maximum precision.")
        @Digits(integer = 12, fraction = 2, message = "Contribution can have at most 2 decimal places.")
        BigDecimal amount,
        LocalDate contributionDate,
        @Size(max = 200) String note
    ) {}

    public record UpdateGoalStatusRequest(@NotNull SavingsGoalStatus status) {}

    public record SavingsGoalDto(
        UUID id, String title, BigDecimal targetAmount, BigDecimal savedAmount,
        BigDecimal remainingAmount, LocalDate targetDate, String iconTheme,
        SavingsGoalStatus status, String currency, Instant createdAt
    ) {}

    public record SavingsContributionDto(
        UUID id, UUID goalId, BigDecimal amount, LocalDate contributionDate, String note, Instant createdAt
    ) {}
}