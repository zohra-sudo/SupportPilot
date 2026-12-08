package com.ensat.backend.controller;

import com.ensat.backend.dto.response.DashboardResponse;
import com.ensat.backend.security.UserPrincipal;
import com.ensat.backend.service.DashboardService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/dashboard")
@RequiredArgsConstructor
public class DashboardController {

    private final DashboardService dashboardService;

    @GetMapping
    public DashboardResponse get(@AuthenticationPrincipal UserPrincipal me) {
        return dashboardService.getDashboard(me.id());
    }
}
