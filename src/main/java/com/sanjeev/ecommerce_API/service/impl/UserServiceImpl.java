package com.sanjeev.ecommerce_API.service.impl;

import com.sanjeev.ecommerce_API.dto.UserRegisterRequestDto;
import com.sanjeev.ecommerce_API.dto.UserResponseDto;
import com.sanjeev.ecommerce_API.dto.UserLoginRequestDto;
import com.sanjeev.ecommerce_API.dto.JwtResponseDto;
import com.sanjeev.ecommerce_API.entity.User;
import com.sanjeev.ecommerce_API.repository.UserRepository;
import com.sanjeev.ecommerce_API.security.JwtUtils;
import com.sanjeev.ecommerce_API.service.UserService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Service implementation for managing user accounts.
 * 
 * Why annotations:
 * 1. @Service: Registers this class as a Service bean in Spring Context.
 * 2. @RequiredArgsConstructor: Lombok annotation that generates a constructor for all final fields,
 *    enabling Constructor Injection.
 */
@Service
@RequiredArgsConstructor
public class UserServiceImpl implements UserService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final AuthenticationManager authenticationManager;
    private final JwtUtils jwtUtils;

    /**
     * Why @Transactional?
     * Marks the method as a transactional boundary. Spring starts a transaction before method entry
     * and commits/rolls back on success/error. Essential for maintaining data integrity.
     */
    @Override
    @Transactional
    public UserResponseDto registerUser(UserRegisterRequestDto requestDto) {
        // 1. Business Validation: Email uniqueness
        if (userRepository.existsByEmail(requestDto.getEmail())) {
            throw new RuntimeException("Email already registered: " + requestDto.getEmail());
        }

        // 2. Map DTO to Entity & encrypt password
        User user = User.builder()
                .name(requestDto.getName())
                .email(requestDto.getEmail())
                .password(passwordEncoder.encode(requestDto.getPassword()))
                .role(requestDto.getRole())
                .build();

        // 3. Save entity
        User savedUser = userRepository.save(user);

        // 4. Map Entity back to Response DTO
        return UserResponseDto.builder()
                .id(savedUser.getId())
                .name(savedUser.getName())
                .email(savedUser.getEmail())
                .role(savedUser.getRole())
                .createdAt(savedUser.getCreatedAt())
                .build();
    }

    /**
     * Authenticates user using AuthenticationManager and returns JWT.
     */
    @Override
    public JwtResponseDto loginUser(UserLoginRequestDto requestDto) {
        // 1. Authenticate user credentials
        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(
                        requestDto.getEmail(),
                        requestDto.getPassword()
                )
        );

        // 2. Store authentication in context
        SecurityContextHolder.getContext().setAuthentication(authentication);

        // 3. Retrieve user principal
        org.springframework.security.core.userdetails.User principal =
                (org.springframework.security.core.userdetails.User) authentication.getPrincipal();

        User user = userRepository.findByEmail(principal.getUsername())
                .orElseThrow(() -> new RuntimeException("User not found after authentication: " + principal.getUsername()));

        // 4. Generate JWT token
        String jwt = jwtUtils.generateToken(user.getEmail(), user.getRole().name());

        return JwtResponseDto.builder()
                .token(jwt)
                .email(user.getEmail())
                .role(user.getRole())
                .build();
    }
}
