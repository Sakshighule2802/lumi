package com.lumi.app.modules.reward;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.lumi.app.modules.auth.dto.*;
import com.lumi.app.modules.companion.MascotSpecies;
import com.lumi.app.modules.user.dto.OnboardingRequest;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.transaction.annotation.Transactional;
import java.util.UUID;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
@Transactional
class AdventureIntegrationTest {
    @Autowired private MockMvc mockMvc;
    @Autowired private ObjectMapper mapper;

    private static final UUID SCARF_ID = UUID.fromString("55555555-5555-5555-5555-555555555502");

    @Test
    void unlockCosmeticRequiresCoinsAndDashboardReconciles() throws Exception {
        String email = "adv." + UUID.randomUUID() + "@example.com";
        mockMvc.perform(post("/api/v1/auth/register").contentType(MediaType.APPLICATION_JSON)
                .content(mapper.writeValueAsString(new RegisterRequest("Sakshi", email, "LumiPass99"))))
            .andExpect(status().isCreated());
        var res = mockMvc.perform(post("/api/v1/auth/login").contentType(MediaType.APPLICATION_JSON)
                .content(mapper.writeValueAsString(new LoginRequest(email, "LumiPass99"))))
            .andExpect(status().isOk()).andReturn();
        String token = mapper.readTree(res.getResponse().getContentAsString()).get("accessToken").asText();

        mockMvc.perform(post("/api/v1/users/me/onboarding").header("Authorization", "Bearer " + token)
                .contentType(MediaType.APPLICATION_JSON)
                .content(mapper.writeValueAsString(new OnboardingRequest("Sakshi", "Asia/Kolkata", MascotSpecies.PANDA, "Mochi"))))
            .andExpect(status().isOk());

        // 0 coins -> unlocking 20-coin scarf fails with 400 INSUFFICIENT_COINS
        mockMvc.perform(post("/api/v1/cosmetics/" + SCARF_ID + "/unlock").header("Authorization", "Bearer " + token))
            .andExpect(status().isBadRequest())
            .andExpect(jsonPath("$.errorCode").value("INSUFFICIENT_COINS"));

        // Complete Daily Check-In (+25 XP, +15 coins) + Personal Easy Quest (+20 XP, +10 coins) = 25 coins
        var qList = mapper.readTree(mockMvc.perform(get("/api/v1/quests").header("Authorization", "Bearer " + token))
            .andExpect(status().isOk()).andReturn().getResponse().getContentAsString());
        String checkinId = null;
        for (var n : qList) if ("MANUAL_CHECK".equals(n.get("criteriaType").asText())) checkinId = n.get("userQuestId").asText();
        mockMvc.perform(post("/api/v1/quests/" + checkinId + "/complete").header("Authorization", "Bearer " + token)).andExpect(status().isOk());

        var pRes = mockMvc.perform(post("/api/v1/quests").header("Authorization", "Bearer " + token)
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"title\":\"Tidy Desk\",\"description\":\"5 min tidy\",\"difficulty\":\"EASY\"}"))
            .andExpect(status().isCreated()).andReturn();
        String pId = mapper.readTree(pRes.getResponse().getContentAsString()).get("userQuestId").asText();
        mockMvc.perform(post("/api/v1/quests/" + pId + "/complete").header("Authorization", "Bearer " + token)).andExpect(status().isOk());

        // Now unlock 20-coin scarf -> leaves 5 coins!
        mockMvc.perform(post("/api/v1/cosmetics/" + SCARF_ID + "/unlock").header("Authorization", "Bearer " + token))
            .andExpect(status().isCreated())
            .andExpect(jsonPath("$.unlocked").value(true));

        mockMvc.perform(get("/api/v1/dashboard").header("Authorization", "Bearer " + token))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.rewards.coinBalance").value(5))
            .andExpect(jsonPath("$.rewards.totalXp").value(45));
    }
}