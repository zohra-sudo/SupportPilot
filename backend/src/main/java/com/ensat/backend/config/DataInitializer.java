package com.ensat.backend.config;

import com.ensat.backend.model.Category;
import com.ensat.backend.model.User;
import com.ensat.backend.model.enums.Role;
import com.ensat.backend.repository.CategoryRepository;
import com.ensat.backend.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

/**
 * Données de départ pour le développement : catégories du cahier des charges
 * et un compte de démonstration par rôle. Ne crée que ce qui n'existe pas déjà.
 */
@Slf4j
@Component
@RequiredArgsConstructor
public class DataInitializer implements CommandLineRunner {

    private final UserRepository userRepository;
    private final CategoryRepository categoryRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    @Transactional
    public void run(String... args) {
        initCategories();
        createUserIfAbsent("admin@supportpilot.com", "Admin123!", "Admin", "Système", Role.ADMIN);
        createUserIfAbsent("manager@supportpilot.com", "Manager123!", "Marie", "Manager", Role.MANAGER);
        createUserIfAbsent("agent@supportpilot.com", "Agent123!", "Adam", "Agent", Role.AGENT);
        createUserIfAbsent("client@supportpilot.com", "Client123!", "Camille", "Client", Role.CLIENT);
    }

    private void initCategories() {
        List<String> names = List.of(
                "Problème technique", "Problème de facturation", "Problème de livraison",
                "Demande de remboursement", "Défaut de produit", "Problème de compte",
                "Demande générale");
        for (String name : names) {
            if (!categoryRepository.existsByName(name)) {
                categoryRepository.save(Category.builder().name(name).build());
            }
        }
    }

    private void createUserIfAbsent(String email, String rawPassword,
                                    String firstName, String lastName, Role role) {
        if (userRepository.existsByEmail(email)) {
            return;
        }
        userRepository.save(User.builder()
                .email(email)
                .passwordHash(passwordEncoder.encode(rawPassword))
                .firstName(firstName)
                .lastName(lastName)
                .role(role)
                .build());
        log.info("Compte de démonstration créé : {} ({})", email, role);
    }
}
