package com.lumi.app.modules.budget.dto;

import jakarta.validation.constraints.*;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.UUID;

public final class BudgetDtos {
    private BudgetDtos() {}

    public record UpsertBudgetRequest(
        @NotNull(message = "Category is required.") UUID categoryId,
        @NotNull(message = "Start date is required.") LocalDate periodStart,
        @NotNull(message = "End date is required.") LocalDate periodEnd,
        @NotNull(message = "Limit amount is required.")
        @DecimalMin(value = "0.01", message = "Budget limit must be greater than zero.")
        @DecimalMax(value = "999999999999.99", message = "Budget limit exceeds maximum precision.")
        @Digits(integer = 12, fraction = 2, message = "Budget limit can have at most 2 decimal places.")
        BigDecimal limitAmount
    ) {}

    public record BudgetDto(
        UUID id, UUID categoryId, String categoryName,
        LocalDate periodStart, LocalDate periodEnd,
        BigDecimal limitAmount, BigDecimal spentAmount, BigDecimal remainingAmount,
        boolean overspent, String currency
    ) {}
}