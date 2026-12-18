package com.lumi.app.modules.companion;

import com.lumi.app.modules.companion.dto.CompanionDto;
import com.lumi.app.modules.companion.dto.UpdateCompanionRequest;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/companion")
public class CompanionController {

    private final CompanionService companionService;

    public CompanionController(CompanionService companionService) {
        this.companionService = companionService;
    }

    @GetMapping
    public ResponseEntity<CompanionDto> getCompanion() {
        return ResponseEntity.ok(companionService.getCurrentUserCompanion());
    }

    @PatchMapping
    public ResponseEntity<CompanionDto> updateCompanion(
            @Valid @RequestBody UpdateCompanionRequest request) {
        return ResponseEntity.ok(companionService.updateCompanion(request));
    }
}