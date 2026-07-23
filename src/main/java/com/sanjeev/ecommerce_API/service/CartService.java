package com.sanjeev.ecommerce_API.service;

import com.sanjeev.ecommerce_API.dto.CartItemRequestDto;
import com.sanjeev.ecommerce_API.dto.CartResponseDto;

public interface CartService {
    CartResponseDto addItemToCart(CartItemRequestDto requestDto, String userEmail);
    CartResponseDto getCart(String userEmail);
    CartResponseDto updateCartItemQuantity(Long productId, Integer quantity, String userEmail);
    CartResponseDto removeItemFromCart(Long productId, String userEmail);
    void clearCart(String userEmail);
}
