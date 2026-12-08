package com.ensat.backend.service.impl;

import com.ensat.backend.dto.request.RatingRequest;
import com.ensat.backend.dto.request.TicketCreateRequest;
import com.ensat.backend.dto.response.TicketHistoryResponse;
import com.ensat.backend.dto.response.TicketResponse;
import com.ensat.backend.exception.BadRequestException;
import com.ensat.backend.exception.ConflictException;
import com.ensat.backend.exception.ForbiddenException;
import com.ensat.backend.exception.ResourceNotFoundException;
import com.ensat.backend.mapper.TicketMapper;
import com.ensat.backend.mapper.UserMapper;
import com.ensat.backend.model.Category;
import com.ensat.backend.model.Ticket;
import com.ensat.backend.model.TicketHistory;
import com.ensat.backend.model.User;
import com.ensat.backend.model.enums.Priority;
import com.ensat.backend.model.enums.Role;
import com.ensat.backend.model.enums.TicketStatus;
import com.ensat.backend.repository.CategoryRepository;
import com.ensat.backend.repository.TicketHistoryRepository;
import com.ensat.backend.repository.TicketRepository;
import com.ensat.backend.repository.UserRepository;
import com.ensat.backend.service.NotificationService;
import com.ensat.backend.service.TicketService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.EnumMap;
import java.util.EnumSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.UUID;

import static com.ensat.backend.model.enums.TicketStatus.*;

@Service
@RequiredArgsConstructor
public class TicketServiceImpl implements TicketService {

    /** Transitions de statut autorisées (règle métier du cahier des charges). */
    private static final Map<TicketStatus, Set<TicketStatus>> TRANSITIONS = new EnumMap<>(TicketStatus.class);

    /** Délai de résolution (SLA simplifié) en heures, selon la priorité. */
    private static final Map<Priority, Integer> SLA_HOURS = new EnumMap<>(Priority.class);

    static {
        TRANSITIONS.put(NOUVEAU, EnumSet.of(OUVERT, EN_COURS));
        TRANSITIONS.put(OUVERT, EnumSet.of(EN_COURS, EN_ATTENTE_CLIENT, ESCALADE, RESOLU));
        TRANSITIONS.put(EN_COURS, EnumSet.of(EN_ATTENTE_CLIENT, ESCALADE, RESOLU));
        TRANSITIONS.put(EN_ATTENTE_CLIENT, EnumSet.of(EN_COURS, RESOLU));
        TRANSITIONS.put(ESCALADE, EnumSet.of(EN_COURS, RESOLU));
        TRANSITIONS.put(RESOLU, EnumSet.of(CLOTURE, EN_COURS));
        TRANSITIONS.put(CLOTURE, EnumSet.noneOf(TicketStatus.class));

        SLA_HOURS.put(Priority.CRITIQUE, 4);
        SLA_HOURS.put(Priority.ELEVEE, 8);
        SLA_HOURS.put(Priority.MOYENNE, 24);
        SLA_HOURS.put(Priority.FAIBLE, 72);
    }

    private final TicketRepository ticketRepository;
    private final TicketHistoryRepository historyRepository;
    private final CategoryRepository categoryRepository;
    private final UserRepository userRepository;
    private final NotificationService notificationService;
    private final TicketAccessPolicy accessPolicy;
    private final TicketMapper ticketMapper;

    // ------------------------------------------------------------------
    // Création
    // ------------------------------------------------------------------
    @Override
    @Transactional
    public TicketResponse create(Long actorId, TicketCreateRequest request) {
        User client = accessPolicy.getActor(actorId);
        if (client.getRole() != Role.CLIENT) {
            throw new ForbiddenException("Seul un client peut créer une réclamation");
        }

        Category category = null;
        if (request.categoryId() != null) {
            category = categoryRepository.findById(request.categoryId())
                    .orElseThrow(() -> new ResourceNotFoundException("Catégorie introuvable"));
        }

        Ticket ticket = Ticket.builder()
                .reference(generateReference())
                .title(request.title().trim())
                .description(request.description().trim())
                .status(NOUVEAU)
                .priority(Priority.MOYENNE)
                .client(client)
                .category(category)
                .dueAt(computeDueAt(LocalDateTime.now(), Priority.MOYENNE))
                .build();
        ticket = ticketRepository.save(ticket);

        addHistory(ticket, client, "CREATION", null, NOUVEAU.name());

        final Ticket saved = ticket;
        userRepository.findByRoleAndActiveTrue(Role.MANAGER).forEach(manager ->
                notificationService.send(manager, saved,
                        "Nouveau ticket " + saved.getReference() + " : " + saved.getTitle()));

        return ticketMapper.toResponse(ticket);
    }

    // ------------------------------------------------------------------
    // Consultation
    // ------------------------------------------------------------------
    @Override
    @Transactional(readOnly = true)
    public TicketResponse getById(Long actorId, Long ticketId) {
        User actor = accessPolicy.getActor(actorId);
        return ticketMapper.toResponse(accessPolicy.getAccessibleTicket(actor, ticketId));
    }

    @Override
    @Transactional(readOnly = true)
    public Page<TicketResponse> search(Long actorId, TicketStatus status, Priority priority,
                                       Long categoryId, String keyword, Pageable pageable) {
        User actor = accessPolicy.getActor(actorId);

        Specification<Ticket> spec = scopeFor(actor);
        if (status != null) {
            spec = spec.and((root, q, cb) -> cb.equal(root.get("status"), status));
        }
        if (priority != null) {
            spec = spec.and((root, q, cb) -> cb.equal(root.get("priority"), priority));
        }
        if (categoryId != null) {
            spec = spec.and((root, q, cb) -> cb.equal(root.get("category").get("id"), categoryId));
        }
        if (keyword != null && !keyword.isBlank()) {
            String pattern = "%" + keyword.trim().toLowerCase() + "%";
            spec = spec.and((root, q, cb) -> cb.or(
                    cb.like(cb.lower(root.get("title")), pattern),
                    cb.like(cb.lower(root.get("reference")), pattern)));
        }
        return ticketRepository.findAll(spec, pageable).map(ticketMapper::toResponse);
    }

    @Override
    @Transactional(readOnly = true)
    public List<TicketHistoryResponse> getHistory(Long actorId, Long ticketId) {
        User actor = accessPolicy.getActor(actorId);
        accessPolicy.getAccessibleTicket(actor, ticketId);
        return historyRepository.findByTicketIdOrderByChangedAtAsc(ticketId)
                .stream().map(ticketMapper::toHistoryResponse).toList();
    }

    // ------------------------------------------------------------------
    // Affectation
    // ------------------------------------------------------------------
    @Override
    @Transactional
    public TicketResponse assign(Long actorId, Long ticketId, Long agentId) {
        User actor = accessPolicy.getActor(actorId);
        requireManagerOrAdmin(actor, "Seul un responsable peut affecter un ticket");

        Ticket ticket = accessPolicy.getAccessibleTicket(actor, ticketId);
        if (ticket.getStatus() == CLOTURE) {
            throw new BadRequestException("Impossible d'affecter un ticket clôturé");
        }

        User agent = userRepository.findById(agentId)
                .orElseThrow(() -> new ResourceNotFoundException("Agent introuvable : " + agentId));
        if (agent.getRole() != Role.AGENT || !agent.isActive()) {
            throw new BadRequestException("L'utilisateur choisi n'est pas un agent actif");
        }

        String oldAgent = ticket.getAgent() == null ? null : UserMapper.fullName(ticket.getAgent());
        ticket.setAgent(agent);
        addHistory(ticket, actor, "ASSIGNMENT", oldAgent, UserMapper.fullName(agent));

        if (ticket.getStatus() == NOUVEAU) {
            ticket.setStatus(OUVERT);
            addHistory(ticket, actor, "STATUS_CHANGE", NOUVEAU.name(), OUVERT.name());
        }
        ticketRepository.save(ticket);

        notificationService.send(agent, ticket,
                "Le ticket " + ticket.getReference() + " vous a été affecté");

        return ticketMapper.toResponse(ticket);
    }

    // ------------------------------------------------------------------
    // Statut
    // ------------------------------------------------------------------
    @Override
    @Transactional
    public TicketResponse updateStatus(Long actorId, Long ticketId, TicketStatus newStatus) {
        User actor = accessPolicy.getActor(actorId);
        if (actor.getRole() == Role.CLIENT) {
            throw new ForbiddenException("Un client ne peut pas modifier le statut d'un ticket");
        }
        Ticket ticket = accessPolicy.getAccessibleTicket(actor, ticketId);

        TicketStatus current = ticket.getStatus();
        if (current == newStatus) {
            throw new BadRequestException("Le ticket est déjà au statut " + newStatus);
        }
        if (!TRANSITIONS.get(current).contains(newStatus)) {
            throw new BadRequestException(
                    "Transition interdite : " + current + " -> " + newStatus);
        }

        ticket.setStatus(newStatus);
        if (newStatus == RESOLU) {
            ticket.setResolvedAt(LocalDateTime.now());
        } else if (current == RESOLU) {
            ticket.setResolvedAt(null); // ticket rouvert
        }
        ticketRepository.save(ticket);
        addHistory(ticket, actor, "STATUS_CHANGE", current.name(), newStatus.name());

        notificationService.send(ticket.getClient(), ticket,
                "Le statut de votre ticket " + ticket.getReference() + " est passé à " + newStatus);

        return ticketMapper.toResponse(ticket);
    }

    // ------------------------------------------------------------------
    // Priorité
    // ------------------------------------------------------------------
    @Override
    @Transactional
    public TicketResponse updatePriority(Long actorId, Long ticketId, Priority newPriority) {
        User actor = accessPolicy.getActor(actorId);
        requireManagerOrAdmin(actor, "Seul un responsable peut modifier la priorité");

        Ticket ticket = accessPolicy.getAccessibleTicket(actor, ticketId);
        Priority old = ticket.getPriority();
        if (old == newPriority) {
            return ticketMapper.toResponse(ticket);
        }
        ticket.setPriority(newPriority);
        ticket.setDueAt(computeDueAt(ticket.getCreatedAt(), newPriority));
        ticketRepository.save(ticket);
        addHistory(ticket, actor, "PRIORITY_CHANGE", old.name(), newPriority.name());

        return ticketMapper.toResponse(ticket);
    }

    // ------------------------------------------------------------------
    // Évaluation
    // ------------------------------------------------------------------
    @Override
    @Transactional
    public TicketResponse rate(Long actorId, Long ticketId, RatingRequest request) {
        User actor = accessPolicy.getActor(actorId);
        Ticket ticket = accessPolicy.getAccessibleTicket(actor, ticketId);

        if (!ticket.getClient().getId().equals(actor.getId())) {
            throw new ForbiddenException("Seul le client du ticket peut l'évaluer");
        }
        if (ticket.getStatus() != RESOLU && ticket.getStatus() != CLOTURE) {
            throw new BadRequestException("Le ticket ne peut être évalué qu'après sa résolution");
        }
        if (ticket.getRating() != null) {
            throw new ConflictException("Ce ticket a déjà été évalué");
        }
        ticket.setRating(request.rating());
        ticket.setRatingComment(request.comment());
        return ticketMapper.toResponse(ticketRepository.save(ticket));
    }

    // ------------------------------------------------------------------
    // Helpers
    // ------------------------------------------------------------------
    private Specification<Ticket> scopeFor(User actor) {
        return switch (actor.getRole()) {
            case CLIENT -> (root, q, cb) -> cb.equal(root.get("client").get("id"), actor.getId());
            case AGENT -> (root, q, cb) -> cb.equal(root.get("agent").get("id"), actor.getId());
            case ADMIN, MANAGER -> (root, q, cb) -> cb.conjunction();
        };
    }

    private void requireManagerOrAdmin(User actor, String message) {
        if (!accessPolicy.isManagerOrAdmin(actor)) {
            throw new ForbiddenException(message);
        }
    }

    private void addHistory(Ticket ticket, User actor, String action, String oldValue, String newValue) {
        historyRepository.save(TicketHistory.builder()
                .ticket(ticket)
                .changedBy(actor)
                .action(action)
                .oldValue(oldValue)
                .newValue(newValue)
                .build());
    }

    private LocalDateTime computeDueAt(LocalDateTime from, Priority priority) {
        return from.plusHours(SLA_HOURS.get(priority));
    }

    private String generateReference() {
        return "TCK-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase();
    }
}
