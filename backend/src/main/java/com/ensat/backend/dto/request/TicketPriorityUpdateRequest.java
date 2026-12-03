package com.ensat.backend.dto.request;

import com.ensat.backend.model.enums.Priority;
import jakarta.validation.constraints.NotNull;

public record TicketPriorityUpdateRequest(@NotNull Priority priority) {}
