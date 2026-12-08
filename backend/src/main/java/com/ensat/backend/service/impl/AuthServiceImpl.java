package com.ensat.backend.service.impl;

import com.ensat.backend.dto.request.LoginRequest;
import com.ensat.backend.dto.request.RegisterRequest;
import com.ensat.backend.dto.response.AuthResponse;
import com.ensat.backend.dto.response.UserResponse;
import com.ensat.backend.exception.ForbiddenException;
import com.ensat.backend.exception.ResourceNotFoundException;
import com.ensat.backend.exception.UnauthorizedException;
import com.ensat.backend.mapper.UserMapper;
import com.ensat.backend.model.User;
import com.ensat.backend.repository.UserRepository;
import com.ensat.backend.security.JwtService;
import com.ensat.backend.service.AuthService;
import com.ensat.backend.service.UserService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class AuthServiceImpl implements AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final UserService userService;
    private final UserMapper userMapper;

    @Override
    @Transactional(readOnly = true)
    public AuthResponse login(LoginRequest request) {
        User user = userRepository.findByEmail(request.email().trim().toLowerCase())
                .orElseThrow(() -> new UnauthorizedException("Email ou mot de passe incorrect"));
        if (!passwordEncoder.matches(request.password(), user.getPasswordHash())) {
            throw new UnauthorizedException("Email ou mot de passe incorrect");
        }
        if (!user.isActive()) {
            throw new ForbiddenException("Ce compte est désactivé");
        }
        return new AuthResponse(jwtService.generateToken(user), userMapper.toResponse(user));
    }

    @Override
    @Transactional
    public AuthResponse register(RegisterRequest request) {
        UserResponse created = userService.registerClient(request);
        User user = userRepository.findById(created.id())
                .orElseThrow(() -> new ResourceNotFoundException("Utilisateur introuvable"));
        return new AuthResponse(jwtService.generateToken(user), created);
    }

    @Override
    @Transactional(readOnly = true)
    public UserResponse me(Long userId) {
        return userService.getById(userId);
    }
}
