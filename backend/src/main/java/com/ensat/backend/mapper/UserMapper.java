package com.ensat.backend.mapper;

import com.ensat.backend.dto.response.UserResponse;
import com.ensat.backend.model.User;
import org.springframework.stereotype.Component;

@Component
public class UserMapper {

    public UserResponse toResponse(User u) {
        return new UserResponse(
                u.getId(), u.getEmail(), u.getFirstName(), u.getLastName(),
                u.getPhone(), u.getRole(), u.isActive(), u.getCreatedAt());
    }

    public static String fullName(User u) {
        return u.getFirstName() + " " + u.getLastName();
    }
}
