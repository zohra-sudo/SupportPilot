package com.ensat.backend.dto.response;

import com.ensat.backend.model.enums.Priority;
import com.ensat.backend.model.enums.TicketStatus;

import java.time.LocalDateTime;

public record TicketResponse(
        Long id,
        String reference,
        String title,
        String description,
        TicketStatus status,
        Priority priority,
        Long categoryId,
        String categoryName,
        Long clientId,
        String clientName,
        Long agentId,
        String agentName,
        LocalDateTime createdAt,
        LocalDateTime updatedAt,
        LocalDateTime dueAt,
        LocalDateTime resolvedAt,
        Integer rating,
        String ratingComment
) {}
