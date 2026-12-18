package com.lumi.app.modules.transaction;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.lumi.app.modules.auth.dto.*;
import com.lumi.app.modules.category.TransactionType;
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
class TransactionIntegrationTest {
    @Autowired private MockMvc mockMvc;
    @Autowired private ObjectMapper mapper;

    private static final UUID SALARY_CAT = UUID.fromString("11111111-1111-1111-1111-111111111101");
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
    void crudReconciliationSoftDeleteAndOwnershipEnforced() throws Exception {
        String userA = authToken("txa." + UUID.randomUUID() + "@example.com");
        String userB = authToken("txb." + UUID.randomUUID() + "@example.com");
        LocalDate today = LocalDate.now(ZoneId.of("Asia/Kolkata"));
        String ym = YearMonth.from(today).toString();

        mockMvc.perform(post("/api/v1/transactions").header("Authorization", "Bearer " + userA)
                .contentType(MediaType.APPLICATION_JSON)
                .content(mapper.writeValueAsString(new UpsertTransactionRequest(TransactionType.INCOME, new BigDecimal("50000.00"), SALARY_CAT, "Salary", today))))
            .andExpect(status().isCreated());

        var expRes = mockMvc.perform(post("/api/v1/transactions").header("Authorization", "Bearer " + userA)
                .contentType(MediaType.APPLICATION_JSON)
                .content(mapper.writeValueAsString(new UpsertTransactionRequest(TransactionType.EXPENSE, new BigDecimal("450.50"), FOOD_CAT, "Lunch", today))))
            .andExpect(status().isCreated()).andReturn();
        String expId = mapper.readTree(expRes.getResponse().getContentAsString()).get("id").asText();

        mockMvc.perform(get("/api/v1/transactions/summary?month=" + ym).header("Authorization", "Bearer " + userA))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.totalIncome").value(50000.00))
            .andExpect(jsonPath("$.totalExpense").value(450.50))
            .andExpect(jsonPath("$.netCashFlow").value(49549.50));

        // Cross-user delete must return 404
        mockMvc.perform(delete("/api/v1/transactions/" + expId).header("Authorization", "Bearer " + userB))
            .andExpect(status().isNotFound());

        // Owner soft-deletes expense -> summary updates
        mockMvc.perform(delete("/api/v1/transactions/" + expId).header("Authorization", "Bearer " + userA))
            .andExpect(status().isNoContent());

        mockMvc.perform(get("/api/v1/transactions/summary?month=" + ym).header("Authorization", "Bearer " + userA))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.totalExpense").value(0));
    }

    @Test
    void rejectsZeroThreeDecimalsAndFutureDate() throws Exception {
        String token = authToken("txval." + UUID.randomUUID() + "@example.com");
        LocalDate today = LocalDate.now(ZoneId.of("Asia/Kolkata"));

        mockMvc.perform(post("/api/v1/transactions").header("Authorization", "Bearer " + token)
                .contentType(MediaType.APPLICATION_JSON)
                .content(mapper.writeValueAsString(new UpsertTransactionRequest(TransactionType.EXPENSE, new BigDecimal("10.123"), FOOD_CAT, "Bad", today))))
            .andExpect(status().isBadRequest());

        mockMvc.perform(post("/api/v1/transactions").header("Authorization", "Bearer " + token)
                .contentType(MediaType.APPLICATION_JSON)
                .content(mapper.writeValueAsString(new UpsertTransactionRequest(TransactionType.EXPENSE, new BigDecimal("100.00"), FOOD_CAT, "Future", today.plusDays(1)))))
            .andExpect(status().isBadRequest())
            .andExpect(jsonPath("$.errorCode").value("FUTURE_DATE_NOT_ALLOWED"));
    }
}