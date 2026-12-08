package com.ensat.backend.controller;

import com.ensat.backend.dto.response.NotificationResponse;
import com.ensat.backend.security.UserPrincipal;
import com.ensat.backend.service.NotificationService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/notifications")
@RequiredArgsConstructor
public class NotificationController {

    private final NotificationService notificationService;

    @GetMapping
    public List<NotificationResponse> list(@AuthenticationPrincipal UserPrincipal me) {
        return notificationService.getMyNotifications(me.id());
    }

    @GetMapping("/unread-count")
    public Map<String, Long> unreadCount(@AuthenticationPrincipal UserPrincipal me) {
        return Map.of("count", notificationService.countUnread(me.id()));
    }

    @PatchMapping("/{id}/read")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void markAsRead(@AuthenticationPrincipal UserPrincipal me, @PathVariable Long id) {
        notificationService.markAsRead(me.id(), id);
    }
}
