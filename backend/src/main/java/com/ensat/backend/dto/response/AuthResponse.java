package com.ensat.backend.dto.response;

public record AuthResponse(
        String token,
        UserResponse user
) {}
