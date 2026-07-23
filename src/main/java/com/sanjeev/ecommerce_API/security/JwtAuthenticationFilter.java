package com.sanjeev.ecommerce_API.security;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.lang.NonNull;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.web.authentication.WebAuthenticationDetailsSource;
import org.springframework.stereotype.Component;
import org.springframework.util.StringUtils;
import org.springframework.web.filter.OncePerRequestFilter;
import java.io.IOException;

/**
 * Filter that intercepts incoming HTTP requests, extracts JWT tokens, 
 * and authenticates the user in Spring's SecurityContext.
 * 
 * Why OncePerRequestFilter?
 * It guarantees a single execution per request dispatch, preventing redundant processing.
 */
@Component
@RequiredArgsConstructor
public class JwtAuthenticationFilter extends OncePerRequestFilter {

    private final JwtUtils jwtUtils;
    private final CustomUserDetailsService userDetailsService;

    @Override
    protected void doFilterInternal(
            @NonNull HttpServletRequest request,
            @NonNull HttpServletResponse response,
            @NonNull FilterChain filterChain
    ) throws ServletException, IOException {
        try {
            // 1. Extract token from header
            String jwt = parseJwt(request);

            // 2. Validate token and authenticate
            if (jwt != null && jwtUtils.validateToken(jwt)) {
                String username = jwtUtils.getEmailFromToken(jwt);

                // Load User details
                UserDetails userDetails = userDetailsService.loadUserByUsername(username);

                // Create Authentication Object
                UsernamePasswordAuthenticationToken authentication =
                        new UsernamePasswordAuthenticationToken(
                                userDetails,
                                null, // Credentials are not needed since we already validated the token
                                userDetails.getAuthorities()
                        );

                authentication.setDetails(new WebAuthenticationDetailsSource().buildDetails(request));

                // 3. Store authentication in context
                SecurityContextHolder.getContext().setAuthentication(authentication);
            }
        } catch (Exception e) {
            logger.error("Cannot set user authentication: {}", e);
        }

        // Proceed down the filter chain
        filterChain.doFilter(request, response);
    }

    /**
     * Helper to extract JWT token from the Authorization header.
     * Expects header format: Authorization: Bearer <token_value>
     */
    private String parseJwt(HttpServletRequest request) {
        String headerAuth = request.getHeader("Authorization");

        if (StringUtils.hasText(headerAuth) && headerAuth.startsWith("Bearer ")) {
            return headerAuth.substring(7); // Extract token minus "Bearer " prefix
        }

        return null;
    }
}
