package com.lumi.app.modules.transaction.dto;

import com.lumi.app.modules.category.TransactionType;
import jakarta.validation.constraints.*;
import java.math.BigDecimal;
import java.time.*;
import java.util.*;

public final class TransactionDtos {
    private TransactionDtos() {}

    public record UpsertTransactionRequest(
        @NotNull(message = "Transaction type is required.") TransactionType type,
        @NotNull(message = "Amount is required.")
        @DecimalMin(value = "0.01", message = "Amount must be greater than zero.")
        @DecimalMax(value = "999999999999.99", message = "Amount exceeds maximum allowed precision.")
        @Digits(integer = 12, fraction = 2, message = "Amount can have at most 2 decimal places.")
        BigDecimal amount,
        @NotNull(message = "Category is required.") UUID categoryId,
        @Size(max = 255, message = "Description must not exceed 255 characters.") String description,
        @NotNull(message = "Transaction date is required.") LocalDate transactionDate
    ) {}

    public record TransactionDto(
        UUID id, TransactionType type, BigDecimal amount, String currency,
        UUID categoryId, String categoryName, String description,
        LocalDate transactionDate, Instant createdAt
    ) {}

    public record TransactionPageResponse(
        List<TransactionDto> items, int page, int size, long totalElements, int totalPages
    ) {}

    public record MonthlyCashFlowDto(
        String month, String currency, BigDecimal totalIncome, BigDecimal totalExpense, BigDecimal netCashFlow
    ) {}
}