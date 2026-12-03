package com.ensat.backend.dto.response;

import java.time.LocalDateTime;

public record TicketHistoryResponse(
        Long id,
        String action,
        String oldValue,
        String newValue,
        String changedByName,
        LocalDateTime changedAt
) {}
