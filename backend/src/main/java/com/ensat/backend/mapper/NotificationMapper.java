package com.ensat.backend.mapper;

import com.ensat.backend.dto.response.NotificationResponse;
import com.ensat.backend.model.Notification;
import org.springframework.stereotype.Component;

@Component
public class NotificationMapper {

    public NotificationResponse toResponse(Notification n) {
        return new NotificationResponse(
                n.getId(),
                n.getTicket() == null ? null : n.getTicket().getId(),
                n.getContent(), n.isRead(), n.getCreatedAt());
    }
}
