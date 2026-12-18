package com.lumi.app.modules.habit;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.lumi.app.modules.auth.dto.*;
import com.lumi.app.modules.habit.dto.HabitDtos.*;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.transaction.annotation.Transactional;
import java.time.*;
import java.util.*;
import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
@Transactional
class HabitAndQuestIntegrationTest {
    @Autowired private MockMvc mockMvc;
    @Autowired private ObjectMapper mapper;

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
    void habitPreventsDuplicateCompletionAndCalculatesStreak() throws Exception {
        String token = authToken("hab." + UUID.randomUUID() + "@example.com");
        LocalDate today = LocalDate.now(ZoneId.of("Asia/Kolkata"));

        var res = mockMvc.perform(post("/api/v1/habits").header("Authorization", "Bearer " + token)
                .contentType(MediaType.APPLICATION_JSON)
                .content(mapper.writeValueAsString(new CreateHabitRequest("Morning Walk", "20 mins", HabitScheduleType.DAILY, List.of(), today.minusDays(1), null))))
            .andExpect(status().isCreated()).andReturn();
        String habitId = mapper.readTree(res.getResponse().getContentAsString()).get("id").asText();

        mockMvc.perform(post("/api/v1/habits/" + habitId + "/completions").header("Authorization", "Bearer " + token)
                .contentType(MediaType.APPLICATION_JSON)
                .content(mapper.writeValueAsString(new CompleteHabitRequest(today.minusDays(1)))))
            .andExpect(status().isCreated()).andExpect(jsonPath("$.currentStreak").value(1));

        mockMvc.perform(post("/api/v1/habits/" + habitId + "/completions").header("Authorization", "Bearer " + token)
                .contentType(MediaType.APPLICATION_JSON)
                .content(mapper.writeValueAsString(new CompleteHabitRequest(today))))
            .andExpect(status().isCreated()).andExpect(jsonPath("$.currentStreak").value(2));

        mockMvc.perform(post("/api/v1/habits/" + habitId + "/completions").header("Authorization", "Bearer " + token)
                .contentType(MediaType.APPLICATION_JSON)
                .content(mapper.writeValueAsString(new CompleteHabitRequest(today))))
            .andExpect(status().isConflict());
    }

    @Test
    void questGrantsRewardsOnceAndRejectsRepeatCompletion() throws Exception {
        String token = authToken("qst." + UUID.randomUUID() + "@example.com");
        var listRes = mockMvc.perform(get("/api/v1/quests").header("Authorization", "Bearer " + token)).andDo(org.springframework.test.web.servlet.result.MockMvcResultHandlers.print())
            .andExpect(status().isOk()).andReturn();
        String body = listRes.getResponse().getContentAsString();
        var quests = mapper.readTree(body);
        assertThat(quests.size()).withFailMessage("Quests response was: " + body).isGreaterThan(0);

        String checkinId = null;
        for (var node : quests) {
            if ("MANUAL_CHECK".equals(node.get("criteriaType").asText())) {
                checkinId = node.get("userQuestId").asText();
                break;
            }
        }
        assertThat(checkinId).withFailMessage("No MANUAL_CHECK quest in: " + body).isNotNull();

        mockMvc.perform(post("/api/v1/quests/" + checkinId + "/complete").header("Authorization", "Bearer " + token))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.status").value("COMPLETED"));

        mockMvc.perform(post("/api/v1/quests/" + checkinId + "/complete").header("Authorization", "Bearer " + token))
            .andExpect(status().isConflict());
    }
}