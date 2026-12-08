package com.ensat.backend.controller;

import com.ensat.backend.dto.request.LoginRequest;
import com.ensat.backend.dto.request.RegisterRequest;
import com.ensat.backend.dto.response.AuthResponse;
import com.ensat.backend.dto.response.UserResponse;
import com.ensat.backend.security.UserPrincipal;
import com.ensat.backend.service.AuthService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {

    private final AuthService authService;

    @PostMapping("/login")
    public AuthResponse login(@Valid @RequestBody LoginRequest request) {
        return authService.login(request);
    }

    @PostMapping("/register")
    @ResponseStatus(HttpStatus.CREATED)
    public AuthResponse register(@Valid @RequestBody RegisterRequest request) {
        return authService.register(request);
    }

    @GetMapping("/me")
    public UserResponse me(@AuthenticationPrincipal UserPrincipal me) {
        return authService.me(me.id());
    }
}
