package com.sanjeev.ecommerce_API.controller;

import com.sanjeev.ecommerce_API.dto.WishlistResponseDto;
import com.sanjeev.ecommerce_API.service.WishlistService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/v1/wishlist")
@RequiredArgsConstructor
@PreAuthorize("hasRole('USER')")
public class WishlistController {

    private final WishlistService wishlistService;

    @PostMapping("/{productId}")
    public ResponseEntity<WishlistResponseDto> addToWishlist(
            @PathVariable Long productId,
            @AuthenticationPrincipal UserDetails userDetails
    ) {
        WishlistResponseDto responseDto = wishlistService.addToWishlist(productId, userDetails.getUsername());
        return new ResponseEntity<>(responseDto, HttpStatus.CREATED);
    }

    @GetMapping
    public ResponseEntity<List<WishlistResponseDto>> getWishlist(@AuthenticationPrincipal UserDetails userDetails) {
        List<WishlistResponseDto> wishlist = wishlistService.getWishlist(userDetails.getUsername());
        return ResponseEntity.ok(wishlist);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> removeFromWishlist(
            @PathVariable Long id,
            @AuthenticationPrincipal UserDetails userDetails
    ) {
        wishlistService.removeFromWishlist(id, userDetails.getUsername());
        return ResponseEntity.noContent().build();
    }
}
