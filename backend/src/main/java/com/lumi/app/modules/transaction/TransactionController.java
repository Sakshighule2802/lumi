package com.lumi.app.modules.transaction;

import com.lumi.app.modules.category.TransactionType;
import com.lumi.app.modules.transaction.dto.TransactionDtos.*;
import jakarta.validation.Valid;
import org.springframework.http.*;
import org.springframework.web.bind.annotation.*;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/transactions")
public class TransactionController {
    private final TransactionService txService;

    public TransactionController(TransactionService txService) {
        this.txService = txService;
    }

    @GetMapping
    public ResponseEntity<TransactionPageResponse> list(
            @RequestParam(required = false) String month,
            @RequestParam(required = false) TransactionType type,
            @RequestParam(required = false) UUID categoryId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        return ResponseEntity.ok(txService.list(month, type, categoryId, page, size));
    }

    @GetMapping("/summary")
    public ResponseEntity<MonthlyCashFlowDto> summary(@RequestParam(required = false) String month) {
        return ResponseEntity.ok(txService.summarizeMonth(month));
    }

    @PostMapping
    public ResponseEntity<TransactionDto> create(@Valid @RequestBody UpsertTransactionRequest req) {
        return ResponseEntity.status(HttpStatus.CREATED).body(txService.create(req));
    }

    @PutMapping("/{id}")
    public ResponseEntity<TransactionDto> update(@PathVariable UUID id, @Valid @RequestBody UpsertTransactionRequest req) {
        return ResponseEntity.ok(txService.update(id, req));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable UUID id) {
        txService.softDelete(id);
        return ResponseEntity.noContent().build();
    }
}