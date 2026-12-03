package com.ensat.backend.model;

import com.ensat.backend.model.enums.Priority;
import com.ensat.backend.model.enums.Sentiment;
import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;

@Entity
@Table(name = "ai_analyses")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class AIAnalysis {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "ticket_id", nullable = false)
    private Ticket ticket;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "suggested_category_id")
    private Category suggestedCategory;

    @Column(name = "category_confidence")
    private Double categoryConfidence;

    @Enumerated(EnumType.STRING)
    @Column(length = 20)
    private Sentiment sentiment;

    /** urgence estimée par l'IA, distincte de la priorité du ticket */
    @Enumerated(EnumType.STRING)
    @Column(length = 20)
    private Priority urgency;

    private String intent;

    @Column(name = "suggested_reply", columnDefinition = "TEXT")
    private String suggestedReply;

    @Column(name = "reply_validated", nullable = false)
    private boolean replyValidated;

    @Column(name = "model_name", length = 100)
    private String modelName;

    @Column(name = "analyzed_at", nullable = false, updatable = false)
    private LocalDateTime analyzedAt;

    @PrePersist
    void onCreate() {
        analyzedAt = LocalDateTime.now();
    }
}
