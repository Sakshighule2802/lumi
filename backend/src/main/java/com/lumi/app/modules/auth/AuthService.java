package com.lumi.app.modules.auth;

import com.lumi.app.exception.ApiException;
import com.lumi.app.modules.auth.dto.*;
import com.lumi.app.modules.user.*;
import com.lumi.app.security.JwtService;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.nio.charset.StandardCharsets;
import java.security.*;
import java.time.Instant;
import java.util.*;

@Service
public class AuthService {
    public record AuthSessionResult(AuthResponse response, String rawRefreshToken) {}

    private final UserRepository userRepo;
    private final RefreshTokenRepository tokenRepo;
    private final PasswordEncoder encoder;
    private final JwtService jwtService;
    private final long refreshTtl;
    private final SecureRandom random = new SecureRandom();

    public AuthService(UserRepository userRepo, RefreshTokenRepository tokenRepo,
            PasswordEncoder encoder, JwtService jwtService,
            @Value("${lumi.security.refresh-token-ttl-seconds}") long refreshTtl) {
        this.userRepo = userRepo;
        this.tokenRepo = tokenRepo;
        this.encoder = encoder;
        this.jwtService = jwtService;
        this.refreshTtl = refreshTtl;
    }

    @Transactional
    public UserSummaryDto register(RegisterRequest req) {
        String email = req.email().trim().toLowerCase(Locale.ROOT);
        if (userRepo.existsByEmailNormalized(email)) {
            throw new ApiException(HttpStatus.CONFLICT, "EMAIL_ALREADY_EXISTS", "Email already registered.");
        }
        String name = req.displayName().trim();
        if (name.isEmpty()) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "INVALID_DISPLAY_NAME", "Display name cannot be blank.");
        }
        Instant now = Instant.now();
        UserEntity user = new UserEntity();
        user.setId(UUID.randomUUID());
        user.setDisplayName(name);
        user.setEmailNormalized(email);
        user.setPasswordHash(encoder.encode(req.password()));
        user.setRole(UserRole.USER);
        user.setTimezone("Asia/Kolkata");
        user.setOnboardingCompleted(false);
        user.setCreatedAt(now);
        user.setUpdatedAt(now);
        return UserSummaryDto.from(userRepo.save(user));
    }

    @Transactional
    public AuthSessionResult login(LoginRequest req) {
        String email = req.email().trim().toLowerCase(Locale.ROOT);
        UserEntity user = userRepo.findByEmailNormalized(email)
            .orElseThrow(() -> new ApiException(HttpStatus.UNAUTHORIZED, "INVALID_CREDENTIALS", "Invalid credentials."));
        if (!encoder.matches(req.password(), user.getPasswordHash())) {
            throw new ApiException(HttpStatus.UNAUTHORIZED, "INVALID_CREDENTIALS", "Invalid credentials.");
        }
        return issueSession(user);
    }

    @Transactional
    public AuthSessionResult refresh(String rawToken) {
        if (rawToken == null || rawToken.isBlank()) {
            throw new ApiException(HttpStatus.UNAUTHORIZED, "INVALID_REFRESH_TOKEN", "Refresh token missing.");
        }
        RefreshTokenEntity existing = tokenRepo.findByTokenHash(sha256(rawToken))
            .orElseThrow(() -> new ApiException(HttpStatus.UNAUTHORIZED, "INVALID_REFRESH_TOKEN", "Invalid refresh token."));
        Instant now = Instant.now();
        if (existing.getRevokedAt() != null || !existing.getExpiresAt().isAfter(now)) {
            throw new ApiException(HttpStatus.UNAUTHORIZED, "INVALID_REFRESH_TOKEN", "Refresh token expired or revoked.");
        }
        existing.setRevokedAt(now);
        tokenRepo.save(existing);
        UserEntity user = userRepo.findById(existing.getUserId())
            .orElseThrow(() -> new ApiException(HttpStatus.UNAUTHORIZED, "USER_NOT_FOUND", "User not found."));
        return issueSession(user);
    }

    @Transactional
    public void logout(String rawToken) {
        if (rawToken == null || rawToken.isBlank()) return;
        tokenRepo.findByTokenHash(sha256(rawToken)).ifPresent(t -> {
            if (t.getRevokedAt() == null) {
                t.setRevokedAt(Instant.now());
                tokenRepo.save(t);
            }
        });
    }

    private AuthSessionResult issueSession(UserEntity user) {
        byte[] bytes = new byte[32];
        random.nextBytes(bytes);
        String rawRefresh = Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);
        Instant now = Instant.now();
        RefreshTokenEntity entity = new RefreshTokenEntity();
        entity.setId(UUID.randomUUID());
        entity.setUserId(user.getId());
        entity.setTokenHash(sha256(rawRefresh));
        entity.setExpiresAt(now.plusSeconds(refreshTtl));
        entity.setCreatedAt(now);
        tokenRepo.save(entity);
        return new AuthSessionResult(
            new AuthResponse(jwtService.generateAccessToken(user), "Bearer", jwtService.getAccessTokenTtlSeconds(), UserSummaryDto.from(user)),
            rawRefresh
        );
    }

    private String sha256(String input) {
        try {
            byte[] hash = MessageDigest.getInstance("SHA-256").digest(input.getBytes(StandardCharsets.UTF_8));
            return HexFormat.of().formatHex(hash);
        } catch (NoSuchAlgorithmException e) {
            throw new IllegalStateException(e);
        }
    }
}