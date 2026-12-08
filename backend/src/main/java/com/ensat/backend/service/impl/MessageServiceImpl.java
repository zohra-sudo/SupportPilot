package com.ensat.backend.service.impl;

import com.ensat.backend.dto.request.MessageCreateRequest;
import com.ensat.backend.dto.response.MessageResponse;
import com.ensat.backend.exception.BadRequestException;
import com.ensat.backend.exception.ForbiddenException;
import com.ensat.backend.mapper.MessageMapper;
import com.ensat.backend.mapper.UserMapper;
import com.ensat.backend.model.Message;
import com.ensat.backend.model.Ticket;
import com.ensat.backend.model.User;
import com.ensat.backend.model.enums.Role;
import com.ensat.backend.model.enums.TicketStatus;
import com.ensat.backend.repository.MessageRepository;
import com.ensat.backend.service.MessageService;
import com.ensat.backend.service.NotificationService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class MessageServiceImpl implements MessageService {

    private final MessageRepository messageRepository;
    private final NotificationService notificationService;
    private final TicketAccessPolicy accessPolicy;
    private final MessageMapper messageMapper;

    @Override
    @Transactional
    public MessageResponse add(Long actorId, Long ticketId, MessageCreateRequest request) {
        User actor = accessPolicy.getActor(actorId);
        Ticket ticket = accessPolicy.getAccessibleTicket(actor, ticketId);

        if (ticket.getStatus() == TicketStatus.CLOTURE) {
            throw new BadRequestException("Ce ticket est clôturé : impossible d'ajouter un message");
        }
        if (actor.getRole() == Role.CLIENT && request.internal()) {
            throw new ForbiddenException("Un client ne peut pas écrire de note interne");
        }

        Message message = messageRepository.save(Message.builder()
                .ticket(ticket)
                .author(actor)
                .content(request.content().trim())
                .internal(request.internal())
                .build());

        notifyCounterpart(actor, ticket, message);
        return messageMapper.toResponse(message);
    }

    @Override
    @Transactional(readOnly = true)
    public List<MessageResponse> getByTicket(Long actorId, Long ticketId) {
        User actor = accessPolicy.getActor(actorId);
        accessPolicy.getAccessibleTicket(actor, ticketId);

        List<Message> messages = (actor.getRole() == Role.CLIENT)
                ? messageRepository.findByTicketIdAndInternalFalseOrderBySentAtAsc(ticketId)
                : messageRepository.findByTicketIdOrderBySentAtAsc(ticketId);
        return messages.stream().map(messageMapper::toResponse).toList();
    }

    /** Client -> prévient l'agent ; équipe support -> prévient le client (sauf note interne). */
    private void notifyCounterpart(User author, Ticket ticket, Message message) {
        String text = "Nouveau message de " + UserMapper.fullName(author)
                + " sur le ticket " + ticket.getReference();
        if (author.getRole() == Role.CLIENT) {
            if (ticket.getAgent() != null) {
                notificationService.send(ticket.getAgent(), ticket, text);
            }
        } else if (!message.isInternal()) {
            notificationService.send(ticket.getClient(), ticket, text);
        }
    }
}
