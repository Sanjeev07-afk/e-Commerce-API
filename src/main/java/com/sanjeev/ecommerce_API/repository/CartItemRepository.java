package com.sanjeev.ecommerce_API.repository;

import com.sanjeev.ecommerce_API.entity.CartItem;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface CartItemRepository extends JpaRepository<CartItem, Long> {
}
