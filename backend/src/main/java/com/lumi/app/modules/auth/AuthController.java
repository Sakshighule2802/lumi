package com.lumi.app.modules.auth;

import com.lumi.app.modules.auth.dto.*;
import jakarta.servlet.http.*;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.*;
import org.springframework.web.bind.annotation.*;
import java.util.Arrays;

@RestController
@RequestMapping("/api/v1/auth")
public class AuthController {
    public static final String REFRESH_COOKIE_NAME = "lumi_refresh_token";
    private final AuthService authService;
    private final long refreshTtl;
    private final boolean cookieSecure;

    public AuthController(AuthService authService,
            @Value("${lumi.security.refresh-token-ttl-seconds}") long refreshTtl,
            @Value("${lumi.security.cookie-secure}") boolean cookieSecure) {
        this.authService = authService;
        this.refreshTtl = refreshTtl;
        this.cookieSecure = cookieSecure;
    }

    @PostMapping("/register")
    public ResponseEntity<UserSummaryDto> register(@Valid @RequestBody RegisterRequest req) {
        return ResponseEntity.status(HttpStatus.CREATED).body(authService.register(req));
    }

    @PostMapping("/login")
    public ResponseEntity<AuthResponse> login(@Valid @RequestBody LoginRequest req) {
        var res = authService.login(req);
        return ResponseEntity.ok()
            .header(HttpHeaders.SET_COOKIE, cookie(res.rawRefreshToken(), refreshTtl).toString())
            .body(res.response());
    }

    @PostMapping("/refresh")
    public ResponseEntity<AuthResponse> refresh(HttpServletRequest req) {
        var res = authService.refresh(readCookie(req));
        return ResponseEntity.ok()
            .header(HttpHeaders.SET_COOKIE, cookie(res.rawRefreshToken(), refreshTtl).toString())
            .body(res.response());
    }

    @PostMapping("/logout")
    public ResponseEntity<Void> logout(HttpServletRequest req) {
        authService.logout(readCookie(req));
        return ResponseEntity.noContent()
            .header(HttpHeaders.SET_COOKIE, cookie("", 0).toString())
            .build();
    }

    private ResponseCookie cookie(String val, long maxAge) {
        return ResponseCookie.from(REFRESH_COOKIE_NAME, val)
            .httpOnly(true).secure(cookieSecure).sameSite("Strict")
            .path("/api/v1/auth").maxAge(maxAge).build();
    }

    private String readCookie(HttpServletRequest req) {
        if (req.getCookies() == null) return null;
        return Arrays.stream(req.getCookies())
            .filter(c -> REFRESH_COOKIE_NAME.equals(c.getName()))
            .map(Cookie::getValue).findFirst().orElse(null);
    }
}