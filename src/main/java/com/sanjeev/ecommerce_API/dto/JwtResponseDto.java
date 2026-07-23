package com.sanjeev.ecommerce_API.dto;

import com.sanjeev.ecommerce_API.entity.Role;
import lombok.*;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class JwtResponseDto {
    private String token;
    private String email;
    private Role role;
}
