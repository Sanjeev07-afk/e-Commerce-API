package com.sanjeev.ecommerce_API.config;

import io.swagger.v3.oas.models.Components;
import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Info;
import io.swagger.v3.oas.models.security.SecurityRequirement;
import io.swagger.v3.oas.models.security.SecurityScheme;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

/**
 * Configuration class to set up OpenAPI 3 (Swagger) documentation.
 */
@Configuration
public class OpenApiConfig {

    /**
     * Builds and registers a custom OpenAPI bean definition.
     * Incorporates security schemas to enable testing protected endpoints using Bearer JWT.
     */
    @Bean
    public OpenAPI customOpenAPI() {
        return new OpenAPI()
                .info(new Info()
                        .title("E-Commerce Backend REST API")
                        .version("1.0")
                        .description("Industry-grade Spring Boot E-Commerce REST API endpoints with JWT Authentication."))
                // Wire the security requirement globally
                .addSecurityItem(new SecurityRequirement().addList("bearerAuth"))
                .components(new Components()
                        .addSecuritySchemes("bearerAuth", new SecurityScheme()
                                .name("bearerAuth")
                                .type(SecurityScheme.Type.HTTP)
                                .scheme("bearer")
                                .bearerFormat("JWT")
                                .in(SecurityScheme.In.HEADER)
                                .description("Enter JWT bearer token. Example: Bearer <token>")));
    }
}
