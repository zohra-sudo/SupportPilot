package com.ensat.backend.dto.request;

import jakarta.validation.constraints.NotBlank;

public record MessageCreateRequest(
        @NotBlank String content,
        boolean internal
) {}
