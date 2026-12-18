package com.lumi.app.modules.transaction;

import com.lumi.app.exception.ApiException;
import com.lumi.app.modules.category.*;
import com.lumi.app.modules.transaction.dto.TransactionDtos.*;
import com.lumi.app.modules.user.*;
import com.lumi.app.security.CurrentUserProvider;
import org.springframework.data.domain.*;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.math.*;
import java.time.*;
import java.time.format.DateTimeParseException;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class TransactionService {
    private final TransactionRepository txRepo;
    private final CategoryRepository catRepo;
    private final UserRepository userRepo;
    private final CurrentUserProvider currentUser;

    public TransactionService(TransactionRepository txRepo, CategoryRepository catRepo,
            UserRepository userRepo, CurrentUserProvider currentUser) {
        this.txRepo = txRepo;
        this.catRepo = catRepo;
        this.userRepo = userRepo;
        this.currentUser = currentUser;
    }

    @Transactional
    public TransactionDto create(UpsertTransactionRequest req) {
        UUID userId = currentUser.getCurrentUserId();
        UserEntity user = loadUser(userId);
        validateDateNotFuture(req.transactionDate(), user.getTimezone());
        CategoryEntity cat = validateCategory(req.categoryId(), req.type(), userId);

        Instant now = Instant.now();
        TransactionEntity entity = new TransactionEntity();
        entity.setId(UUID.randomUUID());
        entity.setUserId(userId);
        entity.setType(req.type());
        entity.setAmount(req.amount().setScale(2, RoundingMode.UNNECESSARY));
        entity.setCategoryId(cat.getId());
        entity.setDescription(normalizeDesc(req.description()));
        entity.setTransactionDate(req.transactionDate());
        entity.setCreatedAt(now);
        entity.setUpdatedAt(now);
        return toDto(txRepo.save(entity), cat.getName());
    }

    @Transactional
    public TransactionDto update(UUID id, UpsertTransactionRequest req) {
        UUID userId = currentUser.getCurrentUserId();
        UserEntity user = loadUser(userId);
        TransactionEntity entity = txRepo.findByIdAndUserIdAndDeletedAtIsNull(id, userId)
            .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "TRANSACTION_NOT_FOUND", "Transaction not found."));
        validateDateNotFuture(req.transactionDate(), user.getTimezone());
        CategoryEntity cat = validateCategory(req.categoryId(), req.type(), userId);

        entity.setType(req.type());
        entity.setAmount(req.amount().setScale(2, RoundingMode.UNNECESSARY));
        entity.setCategoryId(cat.getId());
        entity.setDescription(normalizeDesc(req.description()));
        entity.setTransactionDate(req.transactionDate());
        entity.setUpdatedAt(Instant.now());
        return toDto(txRepo.save(entity), cat.getName());
    }

    @Transactional
    public void softDelete(UUID id) {
        UUID userId = currentUser.getCurrentUserId();
        TransactionEntity entity = txRepo.findByIdAndUserIdAndDeletedAtIsNull(id, userId)
            .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "TRANSACTION_NOT_FOUND", "Transaction not found."));
        Instant now = Instant.now();
        entity.setDeletedAt(now);
        entity.setUpdatedAt(now);
        txRepo.save(entity);
    }

    @Transactional(readOnly = true)
    public TransactionPageResponse list(String month, TransactionType type, UUID categoryId, int page, int size) {
        if (page < 0 || size < 1 || size > 100) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "INVALID_PAGINATION", "Page must be >= 0 and size between 1 and 100.");
        }
        UUID userId = currentUser.getCurrentUserId();
        LocalDate start = null, end = null;
        if (month != null && !month.isBlank()) {
            YearMonth ym = parseYearMonth(month);
            start = ym.atDay(1);
            end = ym.atEndOfMonth();
        }
        Page<TransactionEntity> result = txRepo.searchActive(userId, type, categoryId, start, end, PageRequest.of(page, size));
        Map<UUID, String> catNames = catRepo.findVisibleForUser(userId).stream()
            .collect(Collectors.toMap(CategoryEntity::getId, CategoryEntity::getName));
        var items = result.getContent().stream()
            .map(tx -> toDto(tx, catNames.getOrDefault(tx.getCategoryId(), "Category"))).toList();
        return new TransactionPageResponse(items, result.getNumber(), result.getSize(), result.getTotalElements(), result.getTotalPages());
    }

    @Transactional(readOnly = true)
    public MonthlyCashFlowDto summarizeMonth(String month) {
        UUID userId = currentUser.getCurrentUserId();
        UserEntity user = loadUser(userId);
        YearMonth ym = (month == null || month.isBlank()) ? YearMonth.now(ZoneId.of(user.getTimezone())) : parseYearMonth(month);
        LocalDate start = ym.atDay(1), end = ym.atEndOfMonth();
        BigDecimal income = txRepo.sumActiveByTypeAndDateRange(userId, TransactionType.INCOME, start, end).setScale(2, RoundingMode.HALF_UP);
        BigDecimal expense = txRepo.sumActiveByTypeAndDateRange(userId, TransactionType.EXPENSE, start, end).setScale(2, RoundingMode.HALF_UP);
        return new MonthlyCashFlowDto(ym.toString(), "INR", income, expense, income.subtract(expense));
    }

    private UserEntity loadUser(UUID userId) {
        return userRepo.findById(userId).orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "USER_NOT_FOUND", "User not found."));
    }

    private void validateDateNotFuture(LocalDate date, String tz) {
        if (date.isAfter(LocalDate.now(ZoneId.of(tz)))) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "FUTURE_DATE_NOT_ALLOWED", "Transaction date cannot be in the future.");
        }
    }

    private CategoryEntity validateCategory(UUID categoryId, TransactionType type, UUID userId) {
        CategoryEntity cat = catRepo.findVisibleByIdForUser(categoryId, userId)
            .orElseThrow(() -> new ApiException(HttpStatus.BAD_REQUEST, "INVALID_CATEGORY", "Selected category is invalid."));
        if (cat.getTransactionType() != type) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "CATEGORY_TYPE_MISMATCH", "Category does not match transaction type.");
        }
        return cat;
    }

    private YearMonth parseYearMonth(String month) {
        try { return YearMonth.parse(month.trim()); }
        catch (DateTimeParseException ex) { throw new ApiException(HttpStatus.BAD_REQUEST, "INVALID_MONTH", "Month must use YYYY-MM format."); }
    }

    private String normalizeDesc(String desc) {
        if (desc == null) return null;
        String trimmed = desc.trim();
        return trimmed.isEmpty() ? null : trimmed;
    }

    private TransactionDto toDto(TransactionEntity e, String catName) {
        return new TransactionDto(e.getId(), e.getType(), e.getAmount(), "INR", e.getCategoryId(), catName, e.getDescription(), e.getTransactionDate(), e.getCreatedAt());
    }
}