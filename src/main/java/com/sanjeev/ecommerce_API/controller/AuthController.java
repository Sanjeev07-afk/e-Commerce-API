package com.sanjeev.ecommerce_API.controller;

import com.sanjeev.ecommerce_API.dto.UserRegisterRequestDto;
import com.sanjeev.ecommerce_API.dto.UserResponseDto;
import com.sanjeev.ecommerce_API.dto.UserLoginRequestDto;
import com.sanjeev.ecommerce_API.dto.JwtResponseDto;
import com.sanjeev.ecommerce_API.service.UserService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

/**
 * Controller for handling authentication requests (Registration, Login).
 * 
 * Why @RestController?
 * Marks this class as a REST controller. It ensures that the returned objects are 
 * automatically serialized into JSON and written to the HTTP response body.
 */
@RestController
@RequestMapping("/api/v1/auth")
@RequiredArgsConstructor
public class AuthController {

    private final UserService userService;

    /**
     * Endpoint for user registration.
     * 
     * Why ResponseEntity?
     * It allows us to control the HTTP response headers, HTTP status code (201 Created), and the response body.
     * 
     * Why @Valid?
     * Tells Spring Boot to run input validations defined in UserRegisterRequestDto.
     * If validation fails, it throws MethodArgumentNotValidException.
     */
    @PostMapping("/register")
    public ResponseEntity<UserResponseDto> register(@Valid @RequestBody UserRegisterRequestDto requestDto) {
        UserResponseDto responseDto = userService.registerUser(requestDto);
        return new ResponseEntity<>(responseDto, HttpStatus.CREATED);
    }

    /**
     * Endpoint for user login.
     * Authenticates user credentials and returns a JWT token.
     */
    @PostMapping("/login")
    public ResponseEntity<JwtResponseDto> login(@Valid @RequestBody UserLoginRequestDto requestDto) {
        JwtResponseDto responseDto = userService.loginUser(requestDto);
        return ResponseEntity.ok(responseDto);
    }
}
