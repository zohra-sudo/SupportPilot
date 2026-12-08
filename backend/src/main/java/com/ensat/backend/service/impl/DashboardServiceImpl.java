package com.ensat.backend.service.impl;

import com.ensat.backend.dto.response.DashboardResponse;
import com.ensat.backend.mapper.TicketMapper;
import com.ensat.backend.mapper.UserMapper;
import com.ensat.backend.model.Ticket;
import com.ensat.backend.model.User;
import com.ensat.backend.model.enums.Priority;
import com.ensat.backend.model.enums.Role;
import com.ensat.backend.model.enums.TicketStatus;
import com.ensat.backend.repository.TicketRepository;
import com.ensat.backend.service.DashboardService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class DashboardServiceImpl implements DashboardService {

    private final TicketRepository ticketRepository;
    private final TicketAccessPolicy accessPolicy;
    private final TicketMapper ticketMapper;

    @Override
    @Transactional(readOnly = true)
    public DashboardResponse getDashboard(Long actorId) {
        User actor = accessPolicy.getActor(actorId);
        Specification<Ticket> scope = scopeFor(actor);
        List<Ticket> tickets = ticketRepository.findAll(scope);
        LocalDateTime now = LocalDateTime.now();

        Map<String, Long> byStatus = new LinkedHashMap<>();
        for (TicketStatus s : TicketStatus.values()) byStatus.put(s.name(), 0L);
        Map<String, Long> byPriority = new LinkedHashMap<>();
        for (Priority p : Priority.values()) byPriority.put(p.name(), 0L);
        Map<String, Long> byCategory = new LinkedHashMap<>();
        Map<String, Long> byAgent = new LinkedHashMap<>();

        long open = 0, resolved = 0, overdue = 0, unassigned = 0;
        int ratingSum = 0, ratingCount = 0;
        boolean staffView = actor.getRole() == Role.ADMIN || actor.getRole() == Role.MANAGER;

        for (Ticket t : tickets) {
            byStatus.merge(t.getStatus().name(), 1L, Long::sum);
            byPriority.merge(t.getPriority().name(), 1L, Long::sum);
            byCategory.merge(t.getCategory() == null ? "Non classé" : t.getCategory().getName(), 1L, Long::sum);

            boolean done = t.getStatus() == TicketStatus.RESOLU || t.getStatus() == TicketStatus.CLOTURE;
            if (done) {
                resolved++;
            } else {
                open++;
                if (t.getDueAt() != null && t.getDueAt().isBefore(now)) overdue++;
                if (t.getAgent() == null) {
                    unassigned++;
                } else if (staffView) {
                    byAgent.merge(UserMapper.fullName(t.getAgent()), 1L, Long::sum);
                }
            }
            if (t.getRating() != null) {
                ratingSum += t.getRating();
                ratingCount++;
            }
        }

        Double average = ratingCount == 0 ? null : Math.round((double) ratingSum / ratingCount * 10) / 10.0;

        var recent = ticketRepository
                .findAll(scope, PageRequest.of(0, 5, Sort.by(Sort.Direction.DESC, "createdAt")))
                .map(ticketMapper::toResponse)
                .getContent();

        return new DashboardResponse(tickets.size(), open, resolved, overdue, unassigned, average,
                byStatus, byPriority, sortDesc(byCategory), sortDesc(byAgent), recent);
    }

    private Map<String, Long> sortDesc(Map<String, Long> map) {
        return map.entrySet().stream()
                .sorted(Map.Entry.<String, Long>comparingByValue().reversed())
                .collect(Collectors.toMap(Map.Entry::getKey, Map.Entry::getValue, (a, b) -> a, LinkedHashMap::new));
    }

    private Specification<Ticket> scopeFor(User actor) {
        return switch (actor.getRole()) {
            case CLIENT -> (root, q, cb) -> cb.equal(root.get("client").get("id"), actor.getId());
            case AGENT -> (root, q, cb) -> cb.equal(root.get("agent").get("id"), actor.getId());
            case ADMIN, MANAGER -> (root, q, cb) -> cb.conjunction();
        };
    }
}
