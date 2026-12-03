package com.ensat.backend.dto.response;

import com.ensat.backend.model.enums.Priority;
import com.ensat.backend.model.enums.Sentiment;

import java.time.LocalDateTime;

public record AIAnalysisResponse(
        Long id,
        Long ticketId,
        Long suggestedCategoryId,
        String suggestedCategoryName,
        Double categoryConfidence,
        Sentiment sentiment,
        Priority urgency,
        String intent,
        String suggestedReply,
        boolean replyValidated,
        String modelName,
        LocalDateTime analyzedAt
) {}
