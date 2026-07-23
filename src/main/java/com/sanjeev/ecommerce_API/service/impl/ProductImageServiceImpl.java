package com.sanjeev.ecommerce_API.service.impl;

import com.sanjeev.ecommerce_API.dto.ProductResponseDto;
import com.sanjeev.ecommerce_API.entity.Product;
import com.sanjeev.ecommerce_API.entity.ProductImage;
import com.sanjeev.ecommerce_API.repository.ProductImageRepository;
import com.sanjeev.ecommerce_API.repository.ProductRepository;
import com.sanjeev.ecommerce_API.service.ProductImageService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;
import java.io.File;
import java.io.IOException;
import java.nio.file.*;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ProductImageServiceImpl implements ProductImageService {

    private final ProductRepository productRepository;
    private final ProductImageRepository productImageRepository;
    private static final String UPLOAD_DIR = "uploads";

    @Override
    @Transactional
    public ProductResponseDto uploadProductImage(Long productId, MultipartFile file) {
        Product product = productRepository.findById(productId)
                .orElseThrow(() -> new RuntimeException("Product not found with id: " + productId));

        // 1. Ensure upload directory exists
        File uploadFolder = new File(UPLOAD_DIR);
        if (!uploadFolder.exists()) {
            uploadFolder.mkdirs();
        }

        // 2. Generate unique filename to avoid duplicates
        String fileName = UUID.randomUUID().toString() + "_" + file.getOriginalFilename();
        Path filePath = Paths.get(UPLOAD_DIR, fileName);

        try {
            // 3. Save file to the target path
            Files.copy(file.getInputStream(), filePath, StandardCopyOption.REPLACE_EXISTING);
        } catch (IOException e) {
            throw new RuntimeException("Failed to store image file: " + e.getMessage(), e);
        }

        // 4. Create image entity
        ProductImage productImage = ProductImage.builder()
                .imageUrl("/uploads/" + fileName)
                .product(product)
                .build();

        productImageRepository.save(productImage);

        // 5. Add image to product's transient list so response maps it
        if (product.getImages() != null) {
            product.getImages().add(productImage);
        }

        return mapToProductResponseDto(product);
    }

    @Override
    @Transactional
    public void deleteProductImage(Long imageId) {
        ProductImage productImage = productImageRepository.findById(imageId)
                .orElseThrow(() -> new RuntimeException("Image not found with id: " + imageId));

        // 1. Delete physical file from filesystem
        String relativePath = productImage.getImageUrl().substring(1); // Removes leading "/" (e.g. "uploads/...")
        Path filePath = Paths.get(relativePath);
        try {
            Files.deleteIfExists(filePath);
        } catch (IOException e) {
            System.err.println("Failed to delete physical image file: " + e.getMessage());
        }

        // 2. Delete entity from DB
        productImageRepository.delete(productImage);
    }

    private ProductResponseDto mapToProductResponseDto(Product product) {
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
                                .map(ProductImage::getImageUrl)
                                .collect(Collectors.toList()) : 
                        java.util.Collections.emptyList())
                .build();
    }
}
