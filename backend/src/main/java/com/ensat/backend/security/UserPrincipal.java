package com.ensat.backend.security;

import com.ensat.backend.model.enums.Role;

/** Utilisateur authentifié, injecté dans les controllers avec @AuthenticationPrincipal. */
public record UserPrincipal(Long id, String email, Role role) {}
