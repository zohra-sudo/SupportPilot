package com.ensat.backend.service;

import com.ensat.backend.dto.response.DashboardResponse;

public interface DashboardService {

    /** Statistiques limitées aux tickets que l'utilisateur a le droit de voir. */
    DashboardResponse getDashboard(Long actorId);
}
