package com.lumi.app.modules.user;

import com.lumi.app.modules.user.dto.OnboardingRequest;
import com.lumi.app.modules.user.dto.UpdateProfileRequest;
import com.lumi.app.modules.user.dto.UserProfileResponse;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/users/me")
public class UserProfileController {

    private final UserProfileService userProfileService;

    public UserProfileController(UserProfileService userProfileService) {
        this.userProfileService = userProfileService;
    }

    @GetMapping
    public ResponseEntity<UserProfileResponse> getMe() {
        return ResponseEntity.ok(userProfileService.getCurrentProfile());
    }

    @PostMapping("/onboarding")
    public ResponseEntity<UserProfileResponse> completeOnboarding(
            @Valid @RequestBody OnboardingRequest request) {
        return ResponseEntity.ok(userProfileService.completeOnboarding(request));
    }

    @PatchMapping
    public ResponseEntity<UserProfileResponse> updateProfile(
            @Valid @RequestBody UpdateProfileRequest request) {
        return ResponseEntity.ok(userProfileService.updateProfile(request));
    }
}