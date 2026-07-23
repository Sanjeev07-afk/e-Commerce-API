package com.sanjeev.ecommerce_API.service;

import com.sanjeev.ecommerce_API.dto.UserRegisterRequestDto;
import com.sanjeev.ecommerce_API.dto.UserResponseDto;
import com.sanjeev.ecommerce_API.dto.UserLoginRequestDto;
import com.sanjeev.ecommerce_API.dto.JwtResponseDto;

/**
 * Service interface defining user business logic.
 * Decouples the service implementation from the client controllers.
 */
public interface UserService {
    
    /**
     * Registers a new user.
     * @param requestDto Contains registration details.
     * @return UserResponseDto Contains created user details.
     */
    UserResponseDto registerUser(UserRegisterRequestDto requestDto);

    /**
     * Authenticates a user and returns a JWT token.
     * @param requestDto Contains login credentials.
     * @return JwtResponseDto Contains JWT token and user info.
     */
    JwtResponseDto loginUser(UserLoginRequestDto requestDto);
}
