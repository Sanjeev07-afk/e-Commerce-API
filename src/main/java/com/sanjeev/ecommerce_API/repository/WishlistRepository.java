package com.sanjeev.ecommerce_API.repository;

import com.sanjeev.ecommerce_API.entity.WishlistItem;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface WishlistRepository extends JpaRepository<WishlistItem, Long> {

    List<WishlistItem> findByUserEmail(String email);

    boolean existsByUserEmailAndProductId(String email, Long productId);

    Optional<WishlistItem> findByIdAndUserEmail(Long id, String email);
}
