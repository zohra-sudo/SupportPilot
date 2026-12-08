package com.ensat.backend.service.impl;

import com.ensat.backend.dto.request.RegisterRequest;
import com.ensat.backend.dto.request.UserCreateRequest;
import com.ensat.backend.dto.response.UserResponse;
import com.ensat.backend.exception.ConflictException;
import com.ensat.backend.exception.ResourceNotFoundException;
import com.ensat.backend.mapper.UserMapper;
import com.ensat.backend.model.User;
import com.ensat.backend.model.enums.Role;
import com.ensat.backend.repository.UserRepository;
import com.ensat.backend.service.UserService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class UserServiceImpl implements UserService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final UserMapper userMapper;

    @Override
    @Transactional
    public UserResponse registerClient(RegisterRequest request) {
        User user = buildUser(request.email(), request.password(), request.firstName(),
                request.lastName(), request.phone(), Role.CLIENT);
        return userMapper.toResponse(userRepository.save(user));
    }

    @Override
    @Transactional
    public UserResponse createUser(UserCreateRequest request) {
        User user = buildUser(request.email(), request.password(), request.firstName(),
                request.lastName(), request.phone(), request.role());
        return userMapper.toResponse(userRepository.save(user));
    }

    @Override
    @Transactional(readOnly = true)
    public UserResponse getById(Long id) {
        return userMapper.toResponse(findOrThrow(id));
    }

    @Override
    @Transactional(readOnly = true)
    public List<UserResponse> getAll(Role role) {
        List<User> users = (role == null) ? userRepository.findAll() : userRepository.findByRole(role);
        return users.stream().map(userMapper::toResponse).toList();
    }

    @Override
    @Transactional
    public UserResponse setActive(Long id, boolean active) {
        User user = findOrThrow(id);
        user.setActive(active);
        return userMapper.toResponse(userRepository.save(user));
    }

    // ---------- helpers ----------

    private User buildUser(String email, String rawPassword, String firstName,
                           String lastName, String phone, Role role) {
        String normalizedEmail = email.trim().toLowerCase();
        if (userRepository.existsByEmail(normalizedEmail)) {
            throw new ConflictException("Cette adresse e-mail est déjà utilisée");
        }
        return User.builder()
                .email(normalizedEmail)
                .passwordHash(passwordEncoder.encode(rawPassword))
                .firstName(firstName.trim())
                .lastName(lastName.trim())
                .phone(phone)
                .role(role)
                .build();
    }

    private User findOrThrow(Long id) {
        return userRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Utilisateur introuvable : " + id));
    }
}
