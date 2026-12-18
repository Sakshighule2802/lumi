package com.lumi.app.modules.user.dto;

import com.lumi.app.modules.auth.dto.UserSummaryDto;
import com.lumi.app.modules.companion.dto.CompanionDto;

public record UserProfileResponse(
    UserSummaryDto user,
    String currency,
    CompanionDto companion
) {}