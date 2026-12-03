package com.ensat.backend.repository;

import com.ensat.backend.model.Message;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface MessageRepository extends JpaRepository<Message, Long> {

    /** Tous les messages (vue agent / manager) */
    List<Message> findByTicketIdOrderBySentAtAsc(Long ticketId);

    /** Messages visibles par le client (sans notes internes) */
    List<Message> findByTicketIdAndInternalFalseOrderBySentAtAsc(Long ticketId);
}
