package com.ensat.backend.dto.response;

public record CategoryResponse(
        Long id,
        String name,
        boolean active
) {}
