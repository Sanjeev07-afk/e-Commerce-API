package com.sanjeev.ecommerce_API.dto;

import com.sanjeev.ecommerce_API.entity.Role;
import lombok.*;
import java.time.LocalDateTime;

/**
 * DTO representing user registration/profile response.
 * Excludes sensitive fields like password.
 */
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class UserResponseDto {
    private Long id;
    private String name;
    private String email;
    private Role role;
    private LocalDateTime createdAt;
}
