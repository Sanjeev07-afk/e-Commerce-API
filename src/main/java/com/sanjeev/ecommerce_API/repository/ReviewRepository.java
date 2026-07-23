package com.sanjeev.ecommerce_API.repository;

import com.sanjeev.ecommerce_API.entity.Review;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface ReviewRepository extends JpaRepository<Review, Long> {

    List<Review> findByProductId(Long productId);

    boolean existsByUserEmailAndProductId(String email, Long productId);

    Optional<Review> findByIdAndUserEmail(Long id, String email);
}
