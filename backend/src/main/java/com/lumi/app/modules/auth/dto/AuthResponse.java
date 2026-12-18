package com.lumi.app.modules.auth.dto;

public record AuthResponse(
    String accessToken,
    String tokenType,
    long expiresInSeconds,
    UserSummaryDto user
) {}