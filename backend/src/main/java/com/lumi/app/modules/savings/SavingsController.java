package com.lumi.app.modules.savings;

import com.lumi.app.modules.savings.dto.SavingsDtos.*;
import jakarta.validation.Valid;
import org.springframework.http.*;
import org.springframework.web.bind.annotation.*;
import java.util.*;

@RestController
@RequestMapping("/api/v1/savings-goals")
public class SavingsController {
    private final SavingsService savingsService;
    public SavingsController(SavingsService savingsService) { this.savingsService = savingsService; }

    @GetMapping
    public ResponseEntity<List<SavingsGoalDto>> list() { return ResponseEntity.ok(savingsService.listGoals()); }

    @PostMapping
    public ResponseEntity<SavingsGoalDto> create(@Valid @RequestBody CreateGoalRequest req) {
        return ResponseEntity.status(HttpStatus.CREATED).body(savingsService.createGoal(req));
    }

    @PostMapping("/{id}/contributions")
    public ResponseEntity<SavingsGoalDto> contribute(@PathVariable UUID id, @Valid @RequestBody AddContributionRequest req) {
        return ResponseEntity.status(HttpStatus.CREATED).body(savingsService.addContribution(id, req));
    }

    @GetMapping("/{id}/contributions")
    public ResponseEntity<List<SavingsContributionDto>> contributions(@PathVariable UUID id) {
        return ResponseEntity.ok(savingsService.listContributions(id));
    }

    @PatchMapping("/{id}/status")
    public ResponseEntity<SavingsGoalDto> updateStatus(@PathVariable UUID id, @Valid @RequestBody UpdateGoalStatusRequest req) {
        return ResponseEntity.ok(savingsService.updateStatus(id, req.status()));
    }
}