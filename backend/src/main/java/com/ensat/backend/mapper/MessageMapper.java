package com.ensat.backend.mapper;

import com.ensat.backend.dto.response.MessageResponse;
import com.ensat.backend.model.Message;
import org.springframework.stereotype.Component;

@Component
public class MessageMapper {

    public MessageResponse toResponse(Message m) {
        return new MessageResponse(
                m.getId(), m.getTicket().getId(), m.getAuthor().getId(),
                UserMapper.fullName(m.getAuthor()), m.getContent(),
                m.isInternal(), m.getSentAt());
    }
}
