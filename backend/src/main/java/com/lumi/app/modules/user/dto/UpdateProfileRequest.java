package com.lumi.app.modules.user.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record UpdateProfileRequest(
    @NotBlank(message = "Display name is required.")
    @Size(min = 2, max = 60, message = "Display name must be between 2 and 60 characters.")
    String displayName,

    @NotBlank(message = "Timezone is required.")
    @Size(max = 64, message = "Timezone must not exceed 64 characters.")
    String timezone
) {}