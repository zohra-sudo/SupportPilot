package com.ensat.backend.controller;

import com.ensat.backend.dto.request.*;
import com.ensat.backend.dto.response.*;
import com.ensat.backend.model.enums.Priority;
import com.ensat.backend.model.enums.TicketStatus;
import com.ensat.backend.security.UserPrincipal;
import com.ensat.backend.service.MessageService;
import com.ensat.backend.service.TicketService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/tickets")
@RequiredArgsConstructor
public class TicketController {

    private final TicketService ticketService;
    private final MessageService messageService;

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public TicketResponse create(@AuthenticationPrincipal UserPrincipal me,
                                 @Valid @RequestBody TicketCreateRequest request) {
        return ticketService.create(me.id(), request);
    }

    @GetMapping
    public PageResponse<TicketResponse> search(
            @AuthenticationPrincipal UserPrincipal me,
            @RequestParam(required = false) TicketStatus status,
            @RequestParam(required = false) Priority priority,
            @RequestParam(required = false) Long categoryId,
            @RequestParam(required = false) String keyword,
            @PageableDefault(size = 10, sort = "createdAt", direction = Sort.Direction.DESC) Pageable pageable) {
        return PageResponse.from(
                ticketService.search(me.id(), status, priority, categoryId, keyword, pageable));
    }

    @GetMapping("/{id}")
    public TicketResponse get(@AuthenticationPrincipal UserPrincipal me, @PathVariable Long id) {
        return ticketService.getById(me.id(), id);
    }

    @PatchMapping("/{id}/assign")
    public TicketResponse assign(@AuthenticationPrincipal UserPrincipal me, @PathVariable Long id,
                                 @Valid @RequestBody TicketAssignRequest request) {
        return ticketService.assign(me.id(), id, request.agentId());
    }

    @PatchMapping("/{id}/status")
    public TicketResponse updateStatus(@AuthenticationPrincipal UserPrincipal me, @PathVariable Long id,
                                       @Valid @RequestBody TicketStatusUpdateRequest request) {
        return ticketService.updateStatus(me.id(), id, request.status());
    }

    @PatchMapping("/{id}/priority")
    public TicketResponse updatePriority(@AuthenticationPrincipal UserPrincipal me, @PathVariable Long id,
                                         @Valid @RequestBody TicketPriorityUpdateRequest request) {
        return ticketService.updatePriority(me.id(), id, request.priority());
    }

    @PostMapping("/{id}/rating")
    public TicketResponse rate(@AuthenticationPrincipal UserPrincipal me, @PathVariable Long id,
                               @Valid @RequestBody RatingRequest request) {
        return ticketService.rate(me.id(), id, request);
    }

    @GetMapping("/{id}/history")
    public List<TicketHistoryResponse> history(@AuthenticationPrincipal UserPrincipal me, @PathVariable Long id) {
        return ticketService.getHistory(me.id(), id);
    }

    @GetMapping("/{id}/messages")
    public List<MessageResponse> messages(@AuthenticationPrincipal UserPrincipal me, @PathVariable Long id) {
        return messageService.getByTicket(me.id(), id);
    }

    @PostMapping("/{id}/messages")
    @ResponseStatus(HttpStatus.CREATED)
    public MessageResponse addMessage(@AuthenticationPrincipal UserPrincipal me, @PathVariable Long id,
                                      @Valid @RequestBody MessageCreateRequest request) {
        return messageService.add(me.id(), id, request);
    }
}
