package com.ensat.backend.dto.response;

import com.ensat.backend.model.enums.Role;

import java.time.LocalDateTime;

/** Ne contient jamais passwordHash */
public record UserResponse(
        Long id,
        String email,
        String firstName,
        String lastName,
        String phone,
        Role role,
        boolean active,
        LocalDateTime createdAt
) {}
