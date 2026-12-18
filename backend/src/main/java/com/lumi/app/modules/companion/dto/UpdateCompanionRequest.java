package com.lumi.app.modules.companion.dto;

import com.lumi.app.modules.companion.MascotSpecies;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record UpdateCompanionRequest(
    @NotNull(message = "Mascot species is required.")
    MascotSpecies species,

    @NotBlank(message = "Companion name is required.")
    @Size(max = 40, message = "Companion name must not exceed 40 characters.")
    String displayName
) {}