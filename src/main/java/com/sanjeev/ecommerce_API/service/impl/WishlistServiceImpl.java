package com.sanjeev.ecommerce_API.service.impl;

import com.sanjeev.ecommerce_API.dto.WishlistResponseDto;
import com.sanjeev.ecommerce_API.entity.Product;
import com.sanjeev.ecommerce_API.entity.User;
import com.sanjeev.ecommerce_API.entity.WishlistItem;
import com.sanjeev.ecommerce_API.repository.ProductRepository;
import com.sanjeev.ecommerce_API.repository.UserRepository;
import com.sanjeev.ecommerce_API.repository.WishlistRepository;
import com.sanjeev.ecommerce_API.service.WishlistService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class WishlistServiceImpl implements WishlistService {

    private final WishlistRepository wishlistRepository;
    private final ProductRepository productRepository;
    private final UserRepository userRepository;

    @Override
    @Transactional
    public WishlistResponseDto addToWishlist(Long productId, String userEmail) {
        // Prevent duplicate wishlist items
        if (wishlistRepository.existsByUserEmailAndProductId(userEmail, productId)) {
            throw new RuntimeException("Product is already in your wishlist");
        }

        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new RuntimeException("User not found with email: " + userEmail));

        Product product = productRepository.findById(productId)
                .orElseThrow(() -> new RuntimeException("Product not found with ID: " + productId));

        WishlistItem item = WishlistItem.builder()
                .user(user)
                .product(product)
                .build();

        WishlistItem savedItem = wishlistRepository.save(item);
        return mapToResponseDto(savedItem);
    }

    @Override
    @Transactional(readOnly = true)
    public List<WishlistResponseDto> getWishlist(String userEmail) {
        return wishlistRepository.findByUserEmail(userEmail).stream()
                .map(this::mapToResponseDto)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional
    public void removeFromWishlist(Long id, String userEmail) {
        // Enforce ownership check (IDOR protection)
        WishlistItem item = wishlistRepository.findByIdAndUserEmail(id, userEmail)
                .orElseThrow(() -> new RuntimeException("Wishlist item not found or access denied for ID: " + id));

        wishlistRepository.delete(item);
    }

    private WishlistResponseDto mapToResponseDto(WishlistItem item) {
        return WishlistResponseDto.builder()
                .id(item.getId())
                .productId(item.getProduct().getId())
                .productName(item.getProduct().getName())
                .productPrice(item.getProduct().getPrice())
                .build();
    }
}
