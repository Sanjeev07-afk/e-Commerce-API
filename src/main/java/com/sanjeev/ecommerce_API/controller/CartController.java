package com.sanjeev.ecommerce_API.controller;

import com.sanjeev.ecommerce_API.dto.CartItemRequestDto;
import com.sanjeev.ecommerce_API.dto.CartResponseDto;
import com.sanjeev.ecommerce_API.service.CartService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/cart")
@RequiredArgsConstructor
@PreAuthorize("hasRole('USER')")
public class CartController {

    private final CartService cartService;

    @PostMapping
    public ResponseEntity<CartResponseDto> addItemToCart(
            @Valid @RequestBody CartItemRequestDto requestDto,
            @AuthenticationPrincipal UserDetails userDetails
    ) {
        CartResponseDto responseDto = cartService.addItemToCart(requestDto, userDetails.getUsername());
        return ResponseEntity.ok(responseDto);
    }

    @GetMapping
    public ResponseEntity<CartResponseDto> getCart(@AuthenticationPrincipal UserDetails userDetails) {
        CartResponseDto responseDto = cartService.getCart(userDetails.getUsername());
        return ResponseEntity.ok(responseDto);
    }

    @PutMapping("/items/{productId}")
    public ResponseEntity<CartResponseDto> updateItemQuantity(
            @PathVariable Long productId,
            @RequestParam Integer quantity,
            @AuthenticationPrincipal UserDetails userDetails
    ) {
        CartResponseDto responseDto = cartService.updateCartItemQuantity(productId, quantity, userDetails.getUsername());
        return ResponseEntity.ok(responseDto);
    }

    @DeleteMapping("/items/{productId}")
    public ResponseEntity<CartResponseDto> removeItem(
            @PathVariable Long productId,
            @AuthenticationPrincipal UserDetails userDetails
    ) {
        CartResponseDto responseDto = cartService.removeItemFromCart(productId, userDetails.getUsername());
        return ResponseEntity.ok(responseDto);
    }

    @DeleteMapping
    public ResponseEntity<Void> clearCart(@AuthenticationPrincipal UserDetails userDetails) {
        cartService.clearCart(userDetails.getUsername());
        return ResponseEntity.noContent().build();
    }
}
