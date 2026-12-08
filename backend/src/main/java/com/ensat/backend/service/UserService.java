package com.ensat.backend.service;

import com.ensat.backend.dto.request.RegisterRequest;
import com.ensat.backend.dto.request.UserCreateRequest;
import com.ensat.backend.dto.response.UserResponse;
import com.ensat.backend.model.enums.Role;

import java.util.List;

public interface UserService {

    /** Inscription publique : le compte créé a toujours le rôle CLIENT. */
    UserResponse registerClient(RegisterRequest request);

    /** Création d'un compte (agent, manager...) par l'administrateur. */
    UserResponse createUser(UserCreateRequest request);

    UserResponse getById(Long id);

    /** role == null : tous les utilisateurs. */
    List<UserResponse> getAll(Role role);

    UserResponse setActive(Long id, boolean active);
}
