package com.ensat.backend.repository;

import com.ensat.backend.model.AIAnalysis;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface AIAnalysisRepository extends JpaRepository<AIAnalysis, Long> {

    List<AIAnalysis> findByTicketIdOrderByAnalyzedAtDesc(Long ticketId);

    Optional<AIAnalysis> findFirstByTicketIdOrderByAnalyzedAtDesc(Long ticketId);
}
