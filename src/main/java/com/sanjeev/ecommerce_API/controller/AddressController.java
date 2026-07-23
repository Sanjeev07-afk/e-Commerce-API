package com.sanjeev.ecommerce_API.controller;

import com.sanjeev.ecommerce_API.dto.AddressRequestDto;
import com.sanjeev.ecommerce_API.dto.AddressResponseDto;
import com.sanjeev.ecommerce_API.service.AddressService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;
import java.util.List;

/**
 * Controller for managing user shipping and billing addresses.
 * 
 * Why @PreAuthorize("hasRole('USER')")?
 * Enforces role-based authorization. Only users with the ROLE_USER authority 
 * can invoke endpoints inside this controller.
 */
@RestController
@RequestMapping("/api/v1/addresses")
@RequiredArgsConstructor
@PreAuthorize("hasRole('USER')")
public class AddressController {

    private final AddressService addressService;

    /**
     * Creates a new address for the logged-in user.
     * 
     * Why @AuthenticationPrincipal?
     * Direct injection of the current authenticated user's details (UserDetails)
     * from the Spring Security Context. Secures the request by preventing email spoofing.
     */
    @PostMapping
    public ResponseEntity<AddressResponseDto> addAddress(
            @Valid @RequestBody AddressRequestDto requestDto,
            @AuthenticationPrincipal UserDetails userDetails
    ) {
        AddressResponseDto responseDto = addressService.addAddress(requestDto, userDetails.getUsername());
        return new ResponseEntity<>(responseDto, HttpStatus.CREATED);
    }

    /**
     * Retrieves all addresses for the logged-in user.
     */
    @GetMapping
    public ResponseEntity<List<AddressResponseDto>> getAddresses(
            @AuthenticationPrincipal UserDetails userDetails
    ) {
        List<AddressResponseDto> addresses = addressService.getUserAddresses(userDetails.getUsername());
        return ResponseEntity.ok(addresses);
    }

    /**
     * Updates an existing address by its ID.
     */
    @PutMapping("/{id}")
    public ResponseEntity<AddressResponseDto> updateAddress(
            @PathVariable Long id,
            @Valid @RequestBody AddressRequestDto requestDto,
            @AuthenticationPrincipal UserDetails userDetails
    ) {
        AddressResponseDto responseDto = addressService.updateAddress(id, requestDto, userDetails.getUsername());
        return ResponseEntity.ok(responseDto);
    }

    /**
     * Deletes an address by its ID.
     */
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteAddress(
            @PathVariable Long id,
            @AuthenticationPrincipal UserDetails userDetails
    ) {
        addressService.deleteAddress(id, userDetails.getUsername());
        return ResponseEntity.noContent().build();
    }
}
