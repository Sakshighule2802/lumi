package com.lumi.app.modules.habit;

import com.lumi.app.modules.habit.dto.HabitDtos.*;
import jakarta.validation.Valid;
import org.springframework.http.*;
import org.springframework.web.bind.annotation.*;
import java.util.*;

@RestController
@RequestMapping("/api/v1/habits")
public class HabitController {
    private final HabitService habitService;
    public HabitController(HabitService habitService) { this.habitService = habitService; }

    @GetMapping
    public ResponseEntity<List<HabitDto>> list() { return ResponseEntity.ok(habitService.listHabits()); }

    @PostMapping
    public ResponseEntity<HabitDto> create(@Valid @RequestBody CreateHabitRequest req) {
        return ResponseEntity.status(HttpStatus.CREATED).body(habitService.createHabit(req));
    }

    @PostMapping("/{id}/completions")
    public ResponseEntity<HabitDto> complete(@PathVariable UUID id, @RequestBody(required = false) CompleteHabitRequest req) {
        return ResponseEntity.status(HttpStatus.CREATED).body(habitService.completeHabit(id, req == null ? null : req.date()));
    }

    @PatchMapping("/{id}/archive")
    public ResponseEntity<HabitDto> archive(@PathVariable UUID id) {
        return ResponseEntity.ok(habitService.archiveHabit(id));
    }
}