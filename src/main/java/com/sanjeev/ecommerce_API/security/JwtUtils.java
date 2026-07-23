package com.sanjeev.ecommerce_API.security;

import io.jsonwebtoken.*;
import io.jsonwebtoken.io.Decoders;
import io.jsonwebtoken.security.Keys;
import org.springframework.stereotype.Component;
import java.security.Key;
import java.util.Date;

/**
 * Utility class for managing JSON Web Tokens (JWT).
 */
@Component
public class JwtUtils {

    // A secure 256-bit secret key (Base64-encoded). Must be kept secret in production (stored in application.properties).
    private static final String JWT_SECRET = "9a6747fc6259aa374ab4e1bb03074b8765341cb02c3a5ef5c8392120e3a6cbb5";
    
    // Token expiration: 24 hours in milliseconds (86400000 ms)
    private static final long JWT_EXPIRATION_MS = 86400000L;

    private final Key key = Keys.hmacShaKeyFor(Decoders.BASE64.decode(JWT_SECRET));

    /**
     * Generates a JWT token for the user.
     * 
     * Claims:
     * We add custom claims (like "role") inside the token payload so that the client 
     * and intermediate firewalls can inspect roles without hitting the database.
     */
    public String generateToken(String email, String role) {
        Date now = new Date();
        Date expiryDate = new Date(now.getTime() + JWT_EXPIRATION_MS);

        return Jwts.builder()
                .setSubject(email)
                .claim("role", role)
                .setIssuedAt(now)
                .setExpiration(expiryDate)
                .signWith(key, SignatureAlgorithm.HS256)
                .compact();
    }

    /**
     * Extracts the subject (email) from the token.
     */
    public String getEmailFromToken(String token) {
        Claims claims = Jwts.parserBuilder()
                .setSigningKey(key)
                .build()
                .parseClaimsJws(token)
                .getBody();

        return claims.getSubject();
    }

    /**
     * Validates if the JWT token is active, structured correctly, and signed by our key.
     */
    public boolean validateToken(String token) {
        try {
            Jwts.parserBuilder()
                    .setSigningKey(key)
                    .build()
                    .parseClaimsJws(token);
            return true;
        } catch (JwtException | IllegalArgumentException e) {
            // Log or handle token parsing failures (expired, malformed, invalid signature)
            System.err.println("JWT Validation Error: " + e.getMessage());
        }
        return false;
    }
}
