package com.ensat.backend.dto.request;

import jakarta.validation.constraints.NotNull;

public record TicketAssignRequest(@NotNull Long agentId) {}
