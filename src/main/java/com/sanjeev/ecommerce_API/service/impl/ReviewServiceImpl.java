package com.sanjeev.ecommerce_API.service.impl;

import com.sanjeev.ecommerce_API.dto.ReviewRequestDto;
import com.sanjeev.ecommerce_API.dto.ReviewResponseDto;
import com.sanjeev.ecommerce_API.entity.Product;
import com.sanjeev.ecommerce_API.entity.Review;
import com.sanjeev.ecommerce_API.entity.User;
import com.sanjeev.ecommerce_API.repository.ProductRepository;
import com.sanjeev.ecommerce_API.repository.ReviewRepository;
import com.sanjeev.ecommerce_API.repository.UserRepository;
import com.sanjeev.ecommerce_API.service.ReviewService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ReviewServiceImpl implements ReviewService {

    private final ReviewRepository reviewRepository;
    private final ProductRepository productRepository;
    private final UserRepository userRepository;

    @Override
    @Transactional
    public ReviewResponseDto addReview(Long productId, ReviewRequestDto requestDto, String userEmail) {
        // Enforce only one review per user per product
        if (reviewRepository.existsByUserEmailAndProductId(userEmail, productId)) {
            throw new RuntimeException("You have already submitted a review for this product");
        }

        Product product = productRepository.findById(productId)
                .orElseThrow(() -> new RuntimeException("Product not found with ID: " + productId));

        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new RuntimeException("User not found with email: " + userEmail));

        Review review = Review.builder()
                .product(product)
                .user(user)
                .rating(requestDto.getRating())
                .comment(requestDto.getComment())
                .build();

        Review savedReview = reviewRepository.save(review);
        return mapToResponseDto(savedReview);
    }

    @Override
    @Transactional(readOnly = true)
    public List<ReviewResponseDto> getProductReviews(Long productId) {
        if (!productRepository.existsById(productId)) {
            throw new RuntimeException("Product not found with ID: " + productId);
        }

        return reviewRepository.findByProductId(productId).stream()
                .map(this::mapToResponseDto)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional
    public void deleteReview(Long reviewId, String userEmail) {
        // Enforce ownership check (IDOR protection)
        Review review = reviewRepository.findByIdAndUserEmail(reviewId, userEmail)
                .orElseThrow(() -> new RuntimeException("Review not found or access denied for ID: " + reviewId));

        reviewRepository.delete(review);
    }

    private ReviewResponseDto mapToResponseDto(Review review) {
        return ReviewResponseDto.builder()
                .id(review.getId())
                .productId(review.getProduct().getId())
                .userName(review.getUser().getName())
                .rating(review.getRating())
                .comment(review.getComment())
                .createdAt(review.getCreatedAt())
                .build();
    }
}
