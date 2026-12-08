package com.ensat.backend.dto.response;

import java.util.List;
import java.util.Map;

public record DashboardResponse(
        long total,
        long open,
        long resolved,
        long overdue,
        long unassigned,
        Double averageRating,
        Map<String, Long> byStatus,
        Map<String, Long> byPriority,
        Map<String, Long> byCategory,
        Map<String, Long> byAgent,
        List<TicketResponse> recent
) {}
