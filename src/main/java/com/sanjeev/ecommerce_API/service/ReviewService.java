package com.sanjeev.ecommerce_API.service;

import com.sanjeev.ecommerce_API.dto.ReviewRequestDto;
import com.sanjeev.ecommerce_API.dto.ReviewResponseDto;
import java.util.List;

public interface ReviewService {
    ReviewResponseDto addReview(Long productId, ReviewRequestDto requestDto, String userEmail);
    List<ReviewResponseDto> getProductReviews(Long productId);
    void deleteReview(Long reviewId, String userEmail);
}
