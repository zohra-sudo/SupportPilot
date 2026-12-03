package com.ensat.backend.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record TicketCreateRequest(
        @NotBlank @Size(max = 255) String title,
        @NotBlank String description,
        Long categoryId
) {}
