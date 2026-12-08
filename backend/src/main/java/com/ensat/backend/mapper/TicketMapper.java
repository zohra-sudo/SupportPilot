package com.ensat.backend.mapper;

import com.ensat.backend.dto.response.TicketHistoryResponse;
import com.ensat.backend.dto.response.TicketResponse;
import com.ensat.backend.model.Category;
import com.ensat.backend.model.Ticket;
import com.ensat.backend.model.TicketHistory;
import com.ensat.backend.model.User;
import org.springframework.stereotype.Component;

@Component
public class TicketMapper {

    public TicketResponse toResponse(Ticket t) {
        User client = t.getClient();
        User agent = t.getAgent();
        Category category = t.getCategory();
        return new TicketResponse(
                t.getId(), t.getReference(), t.getTitle(), t.getDescription(),
                t.getStatus(), t.getPriority(),
                category == null ? null : category.getId(),
                category == null ? null : category.getName(),
                client.getId(), UserMapper.fullName(client),
                agent == null ? null : agent.getId(),
                agent == null ? null : UserMapper.fullName(agent),
                t.getCreatedAt(), t.getUpdatedAt(), t.getDueAt(), t.getResolvedAt(),
                t.getRating(), t.getRatingComment());
    }

    public TicketHistoryResponse toHistoryResponse(TicketHistory h) {
        return new TicketHistoryResponse(
                h.getId(), h.getAction(), h.getOldValue(), h.getNewValue(),
                UserMapper.fullName(h.getChangedBy()), h.getChangedAt());
    }
}
