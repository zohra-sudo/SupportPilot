package com.ensat.backend.service.impl;

import com.ensat.backend.dto.response.NotificationResponse;
import com.ensat.backend.exception.ForbiddenException;
import com.ensat.backend.exception.ResourceNotFoundException;
import com.ensat.backend.mapper.NotificationMapper;
import com.ensat.backend.model.Notification;
import com.ensat.backend.model.Ticket;
import com.ensat.backend.model.User;
import com.ensat.backend.repository.NotificationRepository;
import com.ensat.backend.service.NotificationService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class NotificationServiceImpl implements NotificationService {

    private final NotificationRepository notificationRepository;
    private final NotificationMapper notificationMapper;

    @Override
    @Transactional
    public void send(User recipient, Ticket ticket, String content) {
        Notification notification = Notification.builder()
                .recipient(recipient)
                .ticket(ticket)
                .content(content)
                .build();
        notificationRepository.save(notification);
    }

    @Override
    @Transactional(readOnly = true)
    public List<NotificationResponse> getMyNotifications(Long userId) {
        return notificationRepository.findByRecipientIdOrderByCreatedAtDesc(userId)
                .stream().map(notificationMapper::toResponse).toList();
    }

    @Override
    @Transactional(readOnly = true)
    public long countUnread(Long userId) {
        return notificationRepository.countByRecipientIdAndReadFalse(userId);
    }

    @Override
    @Transactional
    public void markAsRead(Long userId, Long notificationId) {
        Notification notification = notificationRepository.findById(notificationId)
                .orElseThrow(() -> new ResourceNotFoundException("Notification introuvable"));
        if (!notification.getRecipient().getId().equals(userId)) {
            throw new ForbiddenException("Cette notification ne vous appartient pas");
        }
        notification.setRead(true);
        notificationRepository.save(notification);
    }
}
