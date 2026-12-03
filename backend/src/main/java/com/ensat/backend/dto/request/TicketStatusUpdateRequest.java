package com.ensat.backend.dto.request;

import com.ensat.backend.model.enums.TicketStatus;
import jakarta.validation.constraints.NotNull;

public record TicketStatusUpdateRequest(@NotNull TicketStatus status) {}
