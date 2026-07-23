package com.sanjeev.ecommerce_API.exception;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.ResponseStatus;

/**
 * Custom runtime exception to handle resource-not-found cases.
 * 
 * Why @ResponseStatus?
 * It maps this exception class directly to an HTTP status code (404 Not Found).
 */
@ResponseStatus(value = HttpStatus.NOT_FOUND)
public class ResourceNotFoundException extends RuntimeException {

    public ResourceNotFoundException(String message) {
        super(message);
    }
}
