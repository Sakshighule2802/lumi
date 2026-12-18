package com.lumi.app.modules.companion.dto;

import com.lumi.app.modules.companion.CompanionEntity;
import com.lumi.app.modules.companion.MascotSpecies;
import java.util.UUID;

public record CompanionDto(
    UUID id,
    MascotSpecies species,
    String displayName
) {
    public static CompanionDto from(CompanionEntity entity) {
        return new CompanionDto(
            entity.getId(),
            entity.getSpecies(),
            entity.getDisplayName()
        );
    }
}