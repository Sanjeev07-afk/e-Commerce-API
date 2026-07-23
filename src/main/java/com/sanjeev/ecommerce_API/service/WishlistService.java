package com.sanjeev.ecommerce_API.service;

import com.sanjeev.ecommerce_API.dto.WishlistResponseDto;
import java.util.List;

public interface WishlistService {
    WishlistResponseDto addToWishlist(Long productId, String userEmail);
    List<WishlistResponseDto> getWishlist(String userEmail);
    void removeFromWishlist(Long id, String userEmail);
}
