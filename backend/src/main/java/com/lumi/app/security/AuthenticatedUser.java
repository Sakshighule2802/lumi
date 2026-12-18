package com.lumi.app.security;

import com.lumi.app.modules.user.UserRole;
import java.util.UUID;

public record AuthenticatedUser(
    UUID userId,
    String email,
    UserRole role
) {}