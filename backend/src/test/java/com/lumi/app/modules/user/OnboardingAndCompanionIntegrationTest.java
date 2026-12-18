package com.lumi.app.modules.user;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.lumi.app.modules.auth.dto.LoginRequest;
import com.lumi.app.modules.auth.dto.RegisterRequest;
import com.lumi.app.modules.companion.MascotSpecies;
import com.lumi.app.modules.companion.dto.UpdateCompanionRequest;
import com.lumi.app.modules.user.dto.OnboardingRequest;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;
import org.springframework.transaction.annotation.Transactional;

import java.util.UUID;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
@Transactional
class OnboardingAndCompanionIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    private String registerAndLogin(String email) throws Exception {
        mockMvc.perform(post("/api/v1/auth/register")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(
                    new RegisterRequest("Sakshi", email, "LumiPass99")
                )))
            .andExpect(status().isCreated());

        MvcResult result = mockMvc.perform(post("/api/v1/auth/login")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(
                    new LoginRequest(email, "LumiPass99")
                )))
            .andExpect(status().isOk())
            .andReturn();

        return objectMapper.readTree(
            result.getResponse().getContentAsString()
        ).get("accessToken").asText();
    }

    @Test
    void onboardingCreatesCompanionAndAllowsSwitchingSpeciesLater() throws Exception {
        String token = registerAndLogin(
            "onboard." + UUID.randomUUID() + "@example.com"
        );

        OnboardingRequest onboarding = new OnboardingRequest(
            "Sakshi K",
            "Asia/Kolkata",
            MascotSpecies.PANDA,
            "Mochi"
        );

        mockMvc.perform(post("/api/v1/users/me/onboarding")
                .header("Authorization", "Bearer " + token)
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(onboarding)))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.currency").value("INR"))
            .andExpect(jsonPath("$.user.onboardingCompleted").value(true))
            .andExpect(jsonPath("$.companion.species").value("PANDA"))
            .andExpect(jsonPath("$.companion.displayName").value("Mochi"));

        UpdateCompanionRequest switchRequest =
            new UpdateCompanionRequest(MascotSpecies.KITTY, "Luna");

        mockMvc.perform(patch("/api/v1/companion")
                .header("Authorization", "Bearer " + token)
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(switchRequest)))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.species").value("KITTY"))
            .andExpect(jsonPath("$.displayName").value("Luna"));
    }

    @Test
    void onboardingRejectsInvalidTimezone() throws Exception {
        String token = registerAndLogin(
            "badtz." + UUID.randomUUID() + "@example.com"
        );

        OnboardingRequest badOnboarding = new OnboardingRequest(
            "Sakshi",
            "Mars/Olympus_Mons",
            MascotSpecies.PUPPY,
            "Biscuit"
        );

        mockMvc.perform(post("/api/v1/users/me/onboarding")
                .header("Authorization", "Bearer " + token)
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(badOnboarding)))
            .andExpect(status().isBadRequest())
            .andExpect(jsonPath("$.errorCode").value("INVALID_TIMEZONE"));
    }
}