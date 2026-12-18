package com.lumi.app.modules.user;

import com.lumi.app.exception.ApiException;
import com.lumi.app.modules.auth.dto.UserSummaryDto;
import com.lumi.app.modules.companion.CompanionEntity;
import com.lumi.app.modules.companion.CompanionRepository;
import com.lumi.app.modules.companion.dto.CompanionDto;
import com.lumi.app.modules.user.dto.OnboardingRequest;
import com.lumi.app.modules.user.dto.UpdateProfileRequest;
import com.lumi.app.modules.user.dto.UserProfileResponse;
import com.lumi.app.security.CurrentUserProvider;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.DateTimeException;
import java.time.Instant;
import java.time.ZoneId;
import java.util.UUID;

@Service
public class UserProfileService {

    private final UserRepository userRepository;
    private final CompanionRepository companionRepository;
    private final CurrentUserProvider currentUserProvider;

    public UserProfileService(
            UserRepository userRepository,
            CompanionRepository companionRepository,
            CurrentUserProvider currentUserProvider) {
        this.userRepository = userRepository;
        this.companionRepository = companionRepository;
        this.currentUserProvider = currentUserProvider;
    }

    @Transactional(readOnly = true)
    public UserProfileResponse getCurrentProfile() {
        UUID userId = currentUserProvider.getCurrentUserId();

        UserEntity user = userRepository.findById(userId)
            .orElseThrow(() -> new ApiException(
                HttpStatus.NOT_FOUND,
                "USER_NOT_FOUND",
                "User not found."
            ));

        CompanionDto companion = companionRepository.findByUserId(userId)
            .map(CompanionDto::from)
            .orElse(null);

        return new UserProfileResponse(
            UserSummaryDto.from(user),
            "INR",
            companion
        );
    }

    @Transactional
    public UserProfileResponse completeOnboarding(OnboardingRequest request) {
        UUID userId = currentUserProvider.getCurrentUserId();

        UserEntity user = userRepository.findById(userId)
            .orElseThrow(() -> new ApiException(
                HttpStatus.NOT_FOUND,
                "USER_NOT_FOUND",
                "User not found."
            ));

        if (user.isOnboardingCompleted()) {
            throw new ApiException(
                HttpStatus.CONFLICT,
                "ONBOARDING_ALREADY_COMPLETED",
                "Onboarding has already been completed."
            );
        }

        String validTimezone = validateTimezone(request.timezone());
        String trimmedUserName = request.displayName().trim();
        String trimmedMascotName = request.mascotName().trim();

        if (trimmedUserName.isEmpty() || trimmedMascotName.isEmpty()) {
            throw new ApiException(
                HttpStatus.BAD_REQUEST,
                "INVALID_NAME",
                "Names cannot be blank."
            );
        }

        Instant now = Instant.now();

        user.setDisplayName(trimmedUserName);
        user.setTimezone(validTimezone);
        user.setOnboardingCompleted(true);
        user.setUpdatedAt(now);
        userRepository.save(user);

        CompanionEntity companion = companionRepository.findByUserId(userId)
            .orElseGet(() -> {
                CompanionEntity newCompanion = new CompanionEntity();
                newCompanion.setId(UUID.randomUUID());
                newCompanion.setUserId(userId);
                newCompanion.setCreatedAt(now);
                return newCompanion;
            });

        companion.setSpecies(request.mascotSpecies());
        companion.setDisplayName(trimmedMascotName);
        companion.setUpdatedAt(now);

        CompanionEntity savedCompanion = companionRepository.save(companion);

        return new UserProfileResponse(
            UserSummaryDto.from(user),
            "INR",
            CompanionDto.from(savedCompanion)
        );
    }

    @Transactional
    public UserProfileResponse updateProfile(UpdateProfileRequest request) {
        UUID userId = currentUserProvider.getCurrentUserId();

        UserEntity user = userRepository.findById(userId)
            .orElseThrow(() -> new ApiException(
                HttpStatus.NOT_FOUND,
                "USER_NOT_FOUND",
                "User not found."
            ));

        String validTimezone = validateTimezone(request.timezone());
        String trimmedName = request.displayName().trim();

        if (trimmedName.isEmpty()) {
            throw new ApiException(
                HttpStatus.BAD_REQUEST,
                "INVALID_DISPLAY_NAME",
                "Display name cannot be blank."
            );
        }

        user.setDisplayName(trimmedName);
        user.setTimezone(validTimezone);
        user.setUpdatedAt(Instant.now());
        userRepository.save(user);

        CompanionDto companion = companionRepository.findByUserId(userId)
            .map(CompanionDto::from)
            .orElse(null);

        return new UserProfileResponse(
            UserSummaryDto.from(user),
            "INR",
            companion
        );
    }

    private String validateTimezone(String timezone) {
        try {
            return ZoneId.of(timezone.trim()).getId();
        } catch (DateTimeException | IllegalArgumentException ex) {
            throw new ApiException(
                HttpStatus.BAD_REQUEST,
                "INVALID_TIMEZONE",
                "Unsupported IANA timezone identifier."
            );
        }
    }
}