package com.lumi.app.modules.quest;

import com.lumi.app.modules.quest.dto.QuestDtos.*;
import jakarta.validation.Valid;
import org.springframework.http.*;
import org.springframework.web.bind.annotation.*;
import java.util.*;

@RestController
@RequestMapping("/api/v1/quests")
public class QuestController {
    private final QuestService questService;
    public QuestController(QuestService questService) { this.questService = questService; }

    @GetMapping
    public ResponseEntity<List<QuestInstanceDto>> list() { return ResponseEntity.ok(questService.listActiveQuests()); }

    @PostMapping
    public ResponseEntity<QuestInstanceDto> createPersonal(@Valid @RequestBody CreatePersonalQuestRequest req) {
        return ResponseEntity.status(HttpStatus.CREATED).body(questService.createPersonalQuest(req));
    }

    @PostMapping("/{userQuestId}/complete")
    public ResponseEntity<QuestInstanceDto> complete(@PathVariable("userQuestId") UUID userQuestId) {
        return ResponseEntity.ok(questService.completeQuest(userQuestId));
    }
}