package com.ensat.backend.dto.response;

import java.time.LocalDateTime;

public record AttachmentResponse(
        Long id,
        String fileName,
        String contentType,
        Long uploadedById,
        LocalDateTime uploadedAt
) {}
