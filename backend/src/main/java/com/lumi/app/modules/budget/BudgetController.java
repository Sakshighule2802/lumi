package com.lumi.app.modules.budget;

import com.lumi.app.modules.budget.dto.BudgetDtos.*;
import jakarta.validation.Valid;
import org.springframework.http.*;
import org.springframework.web.bind.annotation.*;
import java.util.*;

@RestController
@RequestMapping("/api/v1/budgets")
public class BudgetController {
    private final BudgetService budgetService;
    public BudgetController(BudgetService budgetService) { this.budgetService = budgetService; }

    @GetMapping
    public ResponseEntity<List<BudgetDto>> list() { return ResponseEntity.ok(budgetService.listActive()); }

    @PostMapping
    public ResponseEntity<BudgetDto> create(@Valid @RequestBody UpsertBudgetRequest req) {
        return ResponseEntity.status(HttpStatus.CREATED).body(budgetService.create(req));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> archive(@PathVariable UUID id) {
        budgetService.archive(id);
        return ResponseEntity.noContent().build();
    }
}