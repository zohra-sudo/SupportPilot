package com.ensat.backend.repository;

import com.ensat.backend.model.Ticket;
import com.ensat.backend.model.enums.TicketStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;

import java.util.Optional;

public interface TicketRepository
        extends JpaRepository<Ticket, Long>, JpaSpecificationExecutor<Ticket> {

    Optional<Ticket> findByReference(String reference);

    Page<Ticket> findByClientId(Long clientId, Pageable pageable);

    Page<Ticket> findByAgentId(Long agentId, Pageable pageable);

    long countByStatus(TicketStatus status);

    long countByAgentIdAndStatus(Long agentId, TicketStatus status);
}
