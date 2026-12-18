package com.lumi.app.modules.report;

import com.lumi.app.modules.budget.BudgetService;
import com.lumi.app.modules.budget.dto.BudgetDtos.BudgetDto;
import com.lumi.app.modules.companion.CompanionService;
import com.lumi.app.modules.companion.dto.CompanionDto;
import com.lumi.app.modules.habit.HabitService;
import com.lumi.app.modules.habit.dto.HabitDtos.HabitDto;
import com.lumi.app.modules.quest.QuestService;
import com.lumi.app.modules.quest.dto.QuestDtos.QuestInstanceDto;
import com.lumi.app.modules.reward.AdventureService;
import com.lumi.app.modules.reward.dto.AdventureDtos.*;
import com.lumi.app.modules.savings.SavingsService;
import com.lumi.app.modules.savings.dto.SavingsDtos.SavingsGoalDto;
import com.lumi.app.modules.transaction.TransactionService;
import com.lumi.app.modules.transaction.dto.TransactionDtos.MonthlyCashFlowDto;
import com.lumi.app.modules.user.UserProfileService;
import com.lumi.app.modules.user.dto.UserProfileResponse;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/v1")
public class DashboardReportController {

    public record DashboardSummaryDto(
        UserProfileResponse profile,
        CompanionDto companion,
        RewardSummaryDto rewards,
        MonthlyCashFlowDto cashFlow,
        List<BudgetDto> budgets,
        List<SavingsGoalDto> savingsGoals,
        List<HabitDto> habits,
        List<QuestInstanceDto> quests,
        List<AchievementDto> achievements
    ) {}

    private final UserProfileService profileService;
    private final CompanionService companionService;
    private final AdventureService adventureService;
    private final TransactionService txService;
    private final BudgetService budgetService;
    private final SavingsService savingsService;
    private final HabitService habitService;
    private final QuestService questService;

    public DashboardReportController(UserProfileService profileService, CompanionService companionService,
            AdventureService adventureService, TransactionService txService, BudgetService budgetService,
            SavingsService savingsService, HabitService habitService, QuestService questService) {
        this.profileService = profileService;
        this.companionService = companionService;
        this.adventureService = adventureService;
        this.txService = txService;
        this.budgetService = budgetService;
        this.savingsService = savingsService;
        this.habitService = habitService;
        this.questService = questService;
    }

    @GetMapping("/dashboard")
    public ResponseEntity<DashboardSummaryDto> getDashboard(@RequestParam(required = false) String month) {
        var profile = profileService.getCurrentProfile();
        var companion = profile.companion() != null ? companionService.getCurrentUserCompanion() : null;
        var achievements = adventureService.evaluateAndListAchievements();
        var rewards = adventureService.getRewardSummary();
        return ResponseEntity.ok(new DashboardSummaryDto(
            profile, companion, rewards, txService.summarizeMonth(month),
            budgetService.listActive(), savingsService.listGoals(),
            habitService.listHabits(), questService.listActiveQuests(), achievements
        ));
    }
}