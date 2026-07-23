package com.sanjeev.ecommerce_API.dto;

import com.sanjeev.ecommerce_API.entity.Role;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.*;

/**
 * DTO representing user registration request.
 * 
 * Why validation annotations?
 * 1. @NotBlank: Ensures field is not null and has non-whitespace characters.
 * 2. @Email: Validates proper email format.
 * 3. @Size: Limits input length to prevent SQL injection or buffer overruns.
 */
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class UserRegisterRequestDto {

    @NotBlank(message = "Name cannot be blank")
    @Size(min = 2, max = 50, message = "Name must be between 2 and 50 characters")
    private String name;

    @NotBlank(message = "Email cannot be blank")
    @Email(message = "Please provide a valid email address")
    private String email;

    @NotBlank(message = "Password cannot be blank")
    @Size(min = 6, max = 20, message = "Password must be between 6 and 20 characters")
    private String password;

    @NotNull(message = "Role must be specified")
    private Role role;
}
