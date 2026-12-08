package com.ensat.backend.service;

import com.ensat.backend.dto.request.MessageCreateRequest;
import com.ensat.backend.dto.response.MessageResponse;

import java.util.List;

public interface MessageService {

    MessageResponse add(Long actorId, Long ticketId, MessageCreateRequest request);

    /** Un client ne reçoit jamais les notes internes. */
    List<MessageResponse> getByTicket(Long actorId, Long ticketId);
}
