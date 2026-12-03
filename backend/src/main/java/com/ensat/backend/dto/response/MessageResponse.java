package com.ensat.backend.dto.response;

import java.time.LocalDateTime;

public record MessageResponse(
        Long id,
        Long ticketId,
        Long authorId,
        String authorName,
        String content,
        boolean internal,
        LocalDateTime sentAt
) {}
