package com.lumi.app.modules.user.dto;

import com.lumi.app.modules.companion.MascotSpecies;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record OnboardingRequest(
    @NotBlank(message = "Display name is required.")
    @Size(min = 2, max = 60, message = "Display name must be between 2 and 60 characters.")
    String displayName,

    @NotBlank(message = "Timezone is required.")
    @Size(max = 64, message = "Timezone must not exceed 64 characters.")
    String timezone,

    @NotNull(message = "Mascot species is required.")
    MascotSpecies mascotSpecies,

    @NotBlank(message = "Mascot name is required.")
    @Size(max = 40, message = "Mascot name must not exceed 40 characters.")
    String mascotName
) {}