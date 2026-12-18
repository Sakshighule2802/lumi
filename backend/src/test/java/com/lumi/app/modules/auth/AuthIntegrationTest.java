package com.lumi.app.modules.auth;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.lumi.app.modules.auth.dto.*;
import jakarta.servlet.http.Cookie;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.transaction.annotation.Transactional;
import java.util.UUID;
import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
@Transactional
class AuthIntegrationTest {
    @Autowired private MockMvc mockMvc;
    @Autowired private ObjectMapper mapper;

    @Test
    void registerNormalizesEmailAndRejectsDuplicate() throws Exception {
        String email = "Sakshi." + UUID.randomUUID() + "@Example.COM";
        var req = new RegisterRequest("  Sakshi  ", email, "StrongPass1");

        mockMvc.perform(post("/api/v1/auth/register")
                .contentType(MediaType.APPLICATION_JSON).content(mapper.writeValueAsString(req)))
            .andExpect(status().isCreated())
            .andExpect(jsonPath("$.email").value(email.toLowerCase()));

        mockMvc.perform(post("/api/v1/auth/register")
                .contentType(MediaType.APPLICATION_JSON).content(mapper.writeValueAsString(req)))
            .andExpect(status().isConflict());
    }

    @Test
    void loginRefreshAndLogoutLifecycleWorks() throws Exception {
        String email = "flow." + UUID.randomUUID() + "@example.com";
        mockMvc.perform(post("/api/v1/auth/register").contentType(MediaType.APPLICATION_JSON)
                .content(mapper.writeValueAsString(new RegisterRequest("Sakshi", email, "LumiPass99"))))
            .andExpect(status().isCreated());

        var loginRes = mockMvc.perform(post("/api/v1/auth/login").contentType(MediaType.APPLICATION_JSON)
                .content(mapper.writeValueAsString(new LoginRequest(email, "LumiPass99"))))
            .andExpect(status().isOk()).andReturn();

        Cookie cookie = loginRes.getResponse().getCookie(AuthController.REFRESH_COOKIE_NAME);
        assertThat(cookie).isNotNull();

        var refreshRes = mockMvc.perform(post("/api/v1/auth/refresh").cookie(cookie))
            .andExpect(status().isOk()).andReturn();
        Cookie rotated = refreshRes.getResponse().getCookie(AuthController.REFRESH_COOKIE_NAME);

        mockMvc.perform(post("/api/v1/auth/refresh").cookie(cookie)).andExpect(status().isUnauthorized());

        String token = mapper.readTree(refreshRes.getResponse().getContentAsString()).get("accessToken").asText();
        mockMvc.perform(post("/api/v1/auth/logout").header("Authorization", "Bearer " + token).cookie(rotated))
            .andExpect(status().isNoContent());
        mockMvc.perform(post("/api/v1/auth/refresh").cookie(rotated)).andExpect(status().isUnauthorized());
    }
}