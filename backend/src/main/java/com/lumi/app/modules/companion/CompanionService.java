package com.lumi.app.modules.companion;

import com.lumi.app.exception.ApiException;
import com.lumi.app.modules.companion.dto.CompanionDto;
import com.lumi.app.modules.companion.dto.UpdateCompanionRequest;
import com.lumi.app.security.CurrentUserProvider;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.UUID;

@Service
public class CompanionService {

    private final CompanionRepository companionRepository;
    private final CurrentUserProvider currentUserProvider;

    public CompanionService(
            CompanionRepository companionRepository,
            CurrentUserProvider currentUserProvider) {
        this.companionRepository = companionRepository;
        this.currentUserProvider = currentUserProvider;
    }

    @Transactional(readOnly = true)
    public CompanionDto getCurrentUserCompanion() {
        UUID userId = currentUserProvider.getCurrentUserId();

        CompanionEntity entity = companionRepository.findByUserId(userId)
            .orElseThrow(() -> new ApiException(
                HttpStatus.NOT_FOUND,
                "COMPANION_NOT_FOUND",
                "Companion has not been created yet."
            ));

        return CompanionDto.from(entity);
    }

    @Transactional
    public CompanionDto updateCompanion(UpdateCompanionRequest request) {
        UUID userId = currentUserProvider.getCurrentUserId();

        CompanionEntity entity = companionRepository.findByUserId(userId)
            .orElseThrow(() -> new ApiException(
                HttpStatus.NOT_FOUND,
                "COMPANION_NOT_FOUND",
                "Companion has not been created yet."
            ));

        String trimmedName = request.displayName().trim();

        if (trimmedName.isEmpty()) {
            throw new ApiException(
                HttpStatus.BAD_REQUEST,
                "INVALID_COMPANION_NAME",
                "Companion name cannot be blank."
            );
        }

        entity.setSpecies(request.species());
        entity.setDisplayName(trimmedName);
        entity.setUpdatedAt(Instant.now());

        return CompanionDto.from(companionRepository.save(entity));
    }
}