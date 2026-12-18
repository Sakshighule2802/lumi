package com.lumi.app.modules.auth.dto;

import com.lumi.app.modules.user.UserEntity;
import com.lumi.app.modules.user.UserRole;
import java.util.UUID;

public record UserSummaryDto(
    UUID id,
    String displayName,
    String email,
    UserRole role,
    String timezone,
    boolean onboardingCompleted
) {
    public static UserSummaryDto from(UserEntity user) {
        return new UserSummaryDto(
            user.getId(),
            user.getDisplayName(),
            user.getEmailNormalized(),
            user.getRole(),
            user.getTimezone(),
            user.isOnboardingCompleted()
        );
    }
}