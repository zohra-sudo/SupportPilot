package com.ensat.backend.dto.response;

import java.time.LocalDateTime;

public record NotificationResponse(
        Long id,
        Long ticketId,
        String content,
        boolean read,
        LocalDateTime createdAt
) {}
