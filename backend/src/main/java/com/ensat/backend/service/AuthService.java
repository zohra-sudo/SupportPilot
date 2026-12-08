package com.ensat.backend.service;

import com.ensat.backend.dto.request.LoginRequest;
import com.ensat.backend.dto.request.RegisterRequest;
import com.ensat.backend.dto.response.AuthResponse;
import com.ensat.backend.dto.response.UserResponse;

public interface AuthService {

    AuthResponse login(LoginRequest request);

    AuthResponse register(RegisterRequest request);

    UserResponse me(Long userId);
}
