package com.ensat.backend.service;

import com.ensat.backend.dto.request.RatingRequest;
import com.ensat.backend.dto.request.TicketCreateRequest;
import com.ensat.backend.dto.response.TicketHistoryResponse;
import com.ensat.backend.dto.response.TicketResponse;
import com.ensat.backend.model.enums.Priority;
import com.ensat.backend.model.enums.TicketStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import java.util.List;

/**
 * Toutes les méthodes reçoivent l'id de l'utilisateur connecté (actorId) :
 * le service applique lui-même les règles d'accès selon le rôle.
 */
public interface TicketService {

    TicketResponse create(Long actorId, TicketCreateRequest request);

    TicketResponse getById(Long actorId, Long ticketId);

    /** Recherche paginée, limitée automatiquement à ce que l'utilisateur a le droit de voir. */
    Page<TicketResponse> search(Long actorId, TicketStatus status, Priority priority,
                                Long categoryId, String keyword, Pageable pageable);

    TicketResponse assign(Long actorId, Long ticketId, Long agentId);

    TicketResponse updateStatus(Long actorId, Long ticketId, TicketStatus newStatus);

    TicketResponse updatePriority(Long actorId, Long ticketId, Priority newPriority);

    TicketResponse rate(Long actorId, Long ticketId, RatingRequest request);

    List<TicketHistoryResponse> getHistory(Long actorId, Long ticketId);
}
