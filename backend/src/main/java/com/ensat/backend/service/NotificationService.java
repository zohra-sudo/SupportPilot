package com.ensat.backend.service;

import com.ensat.backend.dto.response.NotificationResponse;
import com.ensat.backend.model.Ticket;
import com.ensat.backend.model.User;

import java.util.List;

public interface NotificationService {

    /** Usage interne (appelé par les autres services). */
    void send(User recipient, Ticket ticket, String content);

    List<NotificationResponse> getMyNotifications(Long userId);

    long countUnread(Long userId);

    void markAsRead(Long userId, Long notificationId);
}
