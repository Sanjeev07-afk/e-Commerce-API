package com.sanjeev.ecommerce_API.service;

import com.sanjeev.ecommerce_API.dto.ProductRequestDto;
import com.sanjeev.ecommerce_API.dto.ProductResponseDto;
import org.springframework.data.domain.Page;
import java.math.BigDecimal;

public interface ProductService {
    ProductResponseDto createProduct(ProductRequestDto requestDto);
    ProductResponseDto getProductById(Long id);
    ProductResponseDto updateProduct(Long id, ProductRequestDto requestDto);
    void deleteProduct(Long id);
    Page<ProductResponseDto> searchProducts(
            String keyword,
            Long categoryId,
            BigDecimal minPrice,
            BigDecimal maxPrice,
            int page,
            int size,
            String sortBy,
            String sortDir
    );

    void deductStockOptimistic(Long productId, Integer quantityToDeduct);
    void deductStockPessimistic(Long productId, Integer quantityToDeduct);
}
