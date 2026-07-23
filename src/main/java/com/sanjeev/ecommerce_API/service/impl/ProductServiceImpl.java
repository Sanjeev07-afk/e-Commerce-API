package com.sanjeev.ecommerce_API.service.impl;

import com.sanjeev.ecommerce_API.dto.ProductRequestDto;
import com.sanjeev.ecommerce_API.dto.ProductResponseDto;
import com.sanjeev.ecommerce_API.entity.Category;
import com.sanjeev.ecommerce_API.entity.Product;
import com.sanjeev.ecommerce_API.repository.CategoryRepository;
import com.sanjeev.ecommerce_API.repository.ProductRepository;
import com.sanjeev.ecommerce_API.service.ProductService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import com.sanjeev.ecommerce_API.exception.ResourceNotFoundException;
import java.math.BigDecimal;

@Service
@RequiredArgsConstructor
public class ProductServiceImpl implements ProductService {

    private final ProductRepository productRepository;
    private final CategoryRepository categoryRepository;

    @Override
    @Transactional
    public ProductResponseDto createProduct(ProductRequestDto requestDto) {
        Category category = categoryRepository.findById(requestDto.getCategoryId())
                .orElseThrow(() -> new ResourceNotFoundException("Category not found with id: " + requestDto.getCategoryId()));

        Product product = Product.builder()
                .name(requestDto.getName())
                .description(requestDto.getDescription())
                .price(requestDto.getPrice())
                .quantity(requestDto.getQuantity())
                .category(category)
                .build();

        Product savedProduct = productRepository.save(product);
        return mapToResponseDto(savedProduct);
    }

    @Override
    @Transactional(readOnly = true)
    public ProductResponseDto getProductById(Long id) {
        Product product = productRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Product not found with id: " + id));
        return mapToResponseDto(product);
    }

    @Override
    @Transactional
    public ProductResponseDto updateProduct(Long id, ProductRequestDto requestDto) {
        Product product = productRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Product not found with id: " + id));

        Category category = categoryRepository.findById(requestDto.getCategoryId())
                .orElseThrow(() -> new ResourceNotFoundException("Category not found with id: " + requestDto.getCategoryId()));

        product.setName(requestDto.getName());
        product.setDescription(requestDto.getDescription());
        product.setPrice(requestDto.getPrice());
        product.setQuantity(requestDto.getQuantity());
        product.setCategory(category);

        Product updatedProduct = productRepository.save(product);
        return mapToResponseDto(updatedProduct);
    }

    @Override
    @Transactional
    public void deleteProduct(Long id) {
        Product product = productRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Product not found with id: " + id));
        productRepository.delete(product);
    }

    @Override
    @Transactional(readOnly = true)
    public Page<ProductResponseDto> searchProducts(
            String keyword,
            Long categoryId,
            BigDecimal minPrice,
            BigDecimal maxPrice,
            int page,
            int size,
            String sortBy,
            String sortDir
    ) {
        Sort.Direction direction = sortDir.equalsIgnoreCase("desc") ? Sort.Direction.DESC : Sort.Direction.ASC;
        Pageable pageable = PageRequest.of(page, size, Sort.by(direction, sortBy));

        Page<Product> productPage = productRepository.searchProducts(keyword, categoryId, minPrice, maxPrice, pageable);
        
        // Map elements preserving page metadata
        return productPage.map(this::mapToResponseDto);
    }

    @Override
    @Transactional
    public void deductStockOptimistic(Long productId, Integer quantityToDeduct) {
        Product product = productRepository.findById(productId)
                .orElseThrow(() -> new RuntimeException("Product not found with id: " + productId));

        if (product.getQuantity() < quantityToDeduct) {
            throw new RuntimeException("Insufficient stock for product ID: " + productId + ". Available: " + product.getQuantity());
        }

        product.setQuantity(product.getQuantity() - quantityToDeduct);
        productRepository.save(product); // Hibernate automatically updates version and checks for Optimistic Lock failures
    }

    @Override
    @Transactional
    public void deductStockPessimistic(Long productId, Integer quantityToDeduct) {
        // SELECT ... FOR UPDATE database lock
        Product product = productRepository.findByIdWithPessimisticLock(productId)
                .orElseThrow(() -> new RuntimeException("Product not found with id: " + productId));

        if (product.getQuantity() < quantityToDeduct) {
            throw new RuntimeException("Insufficient stock for product ID: " + productId + ". Available: " + product.getQuantity());
        }

        product.setQuantity(product.getQuantity() - quantityToDeduct);
        productRepository.save(product);
    }

    private ProductResponseDto mapToResponseDto(Product product) {
        return ProductResponseDto.builder()
                .id(product.getId())
                .name(product.getName())
                .description(product.getDescription())
                .price(product.getPrice())
                .quantity(product.getQuantity())
                .categoryId(product.getCategory().getId())
                .categoryName(product.getCategory().getName())
                .imageUrls(product.getImages() != null ? 
                        product.getImages().stream()
                                .map(com.sanjeev.ecommerce_API.entity.ProductImage::getImageUrl)
                                .collect(java.util.stream.Collectors.toList()) : 
                        java.util.Collections.emptyList())
                .build();
    }
}
