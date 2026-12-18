package com.lumi.app.modules.reward;

import com.lumi.app.modules.cosmetic.CosmeticSlot;
import com.lumi.app.modules.reward.dto.AdventureDtos.*;
import org.springframework.http.*;
import org.springframework.web.bind.annotation.*;
import java.util.*;

@RestController
@RequestMapping("/api/v1")
public class AdventureController {
    private final AdventureService adventureService;
    public AdventureController(AdventureService adventureService) { this.adventureService = adventureService; }

    @GetMapping("/rewards/summary")
    public ResponseEntity<RewardSummaryDto> rewardSummary() { return ResponseEntity.ok(adventureService.getRewardSummary()); }

    @GetMapping("/rewards/ledger")
    public ResponseEntity<List<LedgerEntryDto>> ledger() { return ResponseEntity.ok(adventureService.getRecentLedger()); }

    @GetMapping("/achievements")
    public ResponseEntity<List<AchievementDto>> achievements() { return ResponseEntity.ok(adventureService.evaluateAndListAchievements()); }

    @GetMapping("/cosmetics")
    public ResponseEntity<List<CosmeticDto>> cosmetics() { return ResponseEntity.ok(adventureService.listCosmetics()); }

    @PostMapping("/cosmetics/{id}/unlock")
    public ResponseEntity<CosmeticDto> unlock(@PathVariable("id") UUID id) {
        return ResponseEntity.status(HttpStatus.CREATED).body(adventureService.unlockCosmetic(id));
    }

    @PutMapping("/companion/equipped/{slot}")
    public ResponseEntity<Void> equip(@PathVariable("slot") CosmeticSlot slot, @RequestParam("cosmeticId") UUID cosmeticId) {
        adventureService.equipCosmetic(slot, cosmeticId);
        return ResponseEntity.noContent().build();
    }
}