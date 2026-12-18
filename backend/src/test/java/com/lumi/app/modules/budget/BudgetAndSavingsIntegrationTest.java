package com.lumi.app.modules.budget;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.lumi.app.modules.auth.dto.*;
import com.lumi.app.modules.budget.dto.BudgetDtos.UpsertBudgetRequest;
import com.lumi.app.modules.category.TransactionType;
import com.lumi.app.modules.savings.dto.SavingsDtos.*;
import com.lumi.app.modules.transaction.dto.TransactionDtos.UpsertTransactionRequest;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.transaction.annotation.Transactional;
import java.math.BigDecimal;
import java.time.*;
import java.util.UUID;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
@Transactional
class BudgetAndSavingsIntegrationTest {
    @Autowired private MockMvc mockMvc;
    @Autowired private ObjectMapper mapper;

    private static final UUID FOOD_CAT = UUID.fromString("22222222-2222-2222-2222-222222222201");

    private String authToken(String email) throws Exception {
        mockMvc.perform(post("/api/v1/auth/register").contentType(MediaType.APPLICATION_JSON)
                .content(mapper.writeValueAsString(new RegisterRequest("Sakshi", email, "LumiPass99"))))
            .andExpect(status().isCreated());
        var res = mockMvc.perform(post("/api/v1/auth/login").contentType(MediaType.APPLICATION_JSON)
                .content(mapper.writeValueAsString(new LoginRequest(email, "LumiPass99"))))
            .andExpect(status().isOk()).andReturn();
        return mapper.readTree(res.getResponse().getContentAsString()).get("accessToken").asText();
    }

    @Test
    void budgetAllowsNegativeRemainingAndRejectsOverlap() throws Exception {
        String token = authToken("bud." + UUID.randomUUID() + "@example.com");
        LocalDate today = LocalDate.now(ZoneId.of("Asia/Kolkata"));
        YearMonth ym = YearMonth.from(today);

        mockMvc.perform(post("/api/v1/budgets").header("Authorization", "Bearer " + token)
                .contentType(MediaType.APPLICATION_JSON)
                .content(mapper.writeValueAsString(new UpsertBudgetRequest(FOOD_CAT, ym.atDay(1), ym.atEndOfMonth(), new BigDecimal("1000.00")))))
            .andExpect(status().isCreated());

        mockMvc.perform(post("/api/v1/budgets").header("Authorization", "Bearer " + token)
                .contentType(MediaType.APPLICATION_JSON)
                .content(mapper.writeValueAsString(new UpsertBudgetRequest(FOOD_CAT, ym.atDay(10), ym.atEndOfMonth(), new BigDecimal("500.00")))))
            .andExpect(status().isConflict())
            .andExpect(jsonPath("$.errorCode").value("OVERLAPPING_BUDGET"));

        mockMvc.perform(post("/api/v1/transactions").header("Authorization", "Bearer " + token)
                .contentType(MediaType.APPLICATION_JSON)
                .content(mapper.writeValueAsString(new UpsertTransactionRequest(TransactionType.EXPENSE, new BigDecimal("1250.00"), FOOD_CAT, "Feast", today))))
            .andExpect(status().isCreated());

        mockMvc.perform(get("/api/v1/budgets").header("Authorization", "Bearer " + token))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$[0].spentAmount").value(1250.00))
            .andExpect(jsonPath("$[0].remainingAmount").value(-250.00))
            .andExpect(jsonPath("$[0].overspent").value(true));
    }

    @Test
    void savingsRejectsOverfundingAndCompletesAtExactTarget() throws Exception {
        String token = authToken("sav." + UUID.randomUUID() + "@example.com");
        var goalRes = mockMvc.perform(post("/api/v1/savings-goals").header("Authorization", "Bearer " + token)
                .contentType(MediaType.APPLICATION_JSON)
                .content(mapper.writeValueAsString(new CreateGoalRequest("Emergency Fund", new BigDecimal("5000.00"), null, "shield"))))
            .andExpect(status().isCreated()).andReturn();
        String goalId = mapper.readTree(goalRes.getResponse().getContentAsString()).get("id").asText();

        mockMvc.perform(post("/api/v1/savings-goals/" + goalId + "/contributions").header("Authorization", "Bearer " + token)
                .contentType(MediaType.APPLICATION_JSON)
                .content(mapper.writeValueAsString(new AddContributionRequest(new BigDecimal("6000.00"), null, "Too much"))))
            .andExpect(status().isBadRequest())
            .andExpect(jsonPath("$.errorCode").value("OVERFUNDING_NOT_ALLOWED"));

        mockMvc.perform(post("/api/v1/savings-goals/" + goalId + "/contributions").header("Authorization", "Bearer " + token)
                .contentType(MediaType.APPLICATION_JSON)
                .content(mapper.writeValueAsString(new AddContributionRequest(new BigDecimal("5000.00"), null, "Full"))))
            .andExpect(status().isCreated())
            .andExpect(jsonPath("$.status").value("COMPLETED"))
            .andExpect(jsonPath("$.remainingAmount").value(0));
    }
}