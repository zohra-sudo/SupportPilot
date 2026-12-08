package com.ensat.backend.service.impl;

import com.ensat.backend.exception.ForbiddenException;
import com.ensat.backend.exception.ResourceNotFoundException;
import com.ensat.backend.model.Ticket;
import com.ensat.backend.model.User;
import com.ensat.backend.model.enums.Role;
import com.ensat.backend.repository.TicketRepository;
import com.ensat.backend.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

/** Règles d'accès centralisées : qui peut voir quel ticket. */
@Component
@RequiredArgsConstructor
public class TicketAccessPolicy {

    private final UserRepository userRepository;
    private final TicketRepository ticketRepository;

    public User getActor(Long actorId) {
        User user = userRepository.findById(actorId)
                .orElseThrow(() -> new ResourceNotFoundException("Utilisateur introuvable"));
        if (!user.isActive()) {
            throw new ForbiddenException("Compte désactivé");
        }
        return user;
    }

    public Ticket getAccessibleTicket(User actor, Long ticketId) {
        Ticket ticket = ticketRepository.findById(ticketId)
                .orElseThrow(() -> new ResourceNotFoundException("Ticket introuvable : " + ticketId));
        if (!canAccess(actor, ticket)) {
            throw new ForbiddenException("Accès refusé à ce ticket");
        }
        return ticket;
    }

    public boolean canAccess(User actor, Ticket ticket) {
        return switch (actor.getRole()) {
            case ADMIN, MANAGER -> true;
            case AGENT -> ticket.getAgent() != null
                    && ticket.getAgent().getId().equals(actor.getId());
            case CLIENT -> ticket.getClient().getId().equals(actor.getId());
        };
    }

    public boolean isManagerOrAdmin(User actor) {
        return actor.getRole() == Role.MANAGER || actor.getRole() == Role.ADMIN;
    }
}
