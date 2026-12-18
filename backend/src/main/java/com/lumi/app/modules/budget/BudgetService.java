package com.lumi.app.modules.budget;

import com.lumi.app.exception.ApiException;
import com.lumi.app.modules.budget.dto.BudgetDtos.*;
import com.lumi.app.modules.category.*;
import com.lumi.app.modules.transaction.TransactionRepository;
import com.lumi.app.security.CurrentUserProvider;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.math.*;
import java.time.Instant;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class BudgetService {
    private final BudgetRepository budgetRepo;
    private final CategoryRepository catRepo;
    private final TransactionRepository txRepo;
    private final CurrentUserProvider currentUser;

    public BudgetService(BudgetRepository budgetRepo, CategoryRepository catRepo,
            TransactionRepository txRepo, CurrentUserProvider currentUser) {
        this.budgetRepo = budgetRepo;
        this.catRepo = catRepo;
        this.txRepo = txRepo;
        this.currentUser = currentUser;
    }

    @Transactional(readOnly = true)
    public List<BudgetDto> listActive() {
        UUID userId = currentUser.getCurrentUserId();
        Map<UUID, String> catNames = catRepo.findVisibleForUser(userId).stream()
            .collect(Collectors.toMap(CategoryEntity::getId, CategoryEntity::getName));
        return budgetRepo.findByUserIdAndStatusOrderByPeriodStartDesc(userId, BudgetStatus.ACTIVE)
            .stream().map(b -> toDto(b, catNames.getOrDefault(b.getCategoryId(), "Category"))).toList();
    }

    @Transactional
    public BudgetDto create(UpsertBudgetRequest req) {
        UUID userId = currentUser.getCurrentUserId();
        validatePeriod(req);
        CategoryEntity cat = validateExpenseCategory(req.categoryId(), userId);
        if (budgetRepo.existsOverlappingActiveBudget(userId, cat.getId(), req.periodStart(), req.periodEnd(), null)) {
            throw new ApiException(HttpStatus.CONFLICT, "OVERLAPPING_BUDGET", "An active budget already overlaps this category and period.");
        }
        BudgetEntity entity = new BudgetEntity();
        entity.setId(UUID.randomUUID());
        entity.setUserId(userId);
        entity.setCategoryId(cat.getId());
        entity.setPeriodStart(req.periodStart());
        entity.setPeriodEnd(req.periodEnd());
        entity.setLimitAmount(req.limitAmount().setScale(2, RoundingMode.UNNECESSARY));
        entity.setStatus(BudgetStatus.ACTIVE);
        entity.setCreatedAt(Instant.now());
        return toDto(budgetRepo.save(entity), cat.getName());
    }

    @Transactional
    public void archive(UUID id) {
        UUID userId = currentUser.getCurrentUserId();
        BudgetEntity entity = budgetRepo.findByIdAndUserId(id, userId)
            .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "BUDGET_NOT_FOUND", "Budget not found."));
        entity.setStatus(BudgetStatus.ARCHIVED);
        budgetRepo.save(entity);
    }

    private void validatePeriod(UpsertBudgetRequest req) {
        if (req.periodStart().isAfter(req.periodEnd())) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "INVALID_DATE_RANGE", "Start date must be on or before end date.");
        }
    }

    private CategoryEntity validateExpenseCategory(UUID categoryId, UUID userId) {
        CategoryEntity cat = catRepo.findVisibleByIdForUser(categoryId, userId)
            .orElseThrow(() -> new ApiException(HttpStatus.BAD_REQUEST, "INVALID_CATEGORY", "Category not found."));
        if (cat.getTransactionType() != TransactionType.EXPENSE) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "BUDGET_REQUIRES_EXPENSE_CATEGORY", "Budgets can only be set on expense categories.");
        }
        return cat;
    }

    private BudgetDto toDto(BudgetEntity b, String catName) {
        BigDecimal spent = txRepo.sumActiveExpensesByCategoryAndDateRange(
            b.getUserId(), b.getCategoryId(), b.getPeriodStart(), b.getPeriodEnd()
        ).setScale(2, RoundingMode.HALF_UP);
        BigDecimal remaining = b.getLimitAmount().subtract(spent);
        return new BudgetDto(b.getId(), b.getCategoryId(), catName, b.getPeriodStart(), b.getPeriodEnd(),
            b.getLimitAmount(), spent, remaining, remaining.compareTo(BigDecimal.ZERO) < 0, "INR");
    }
}