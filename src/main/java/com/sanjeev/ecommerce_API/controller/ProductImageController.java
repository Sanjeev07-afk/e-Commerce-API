package com.sanjeev.ecommerce_API.controller;

import com.sanjeev.ecommerce_API.dto.ProductResponseDto;
import com.sanjeev.ecommerce_API.service.ProductImageService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

@RestController
@RequestMapping("/api/v1/products")
@RequiredArgsConstructor
@PreAuthorize("hasRole('ADMIN')")
public class ProductImageController {

    private final ProductImageService productImageService;

    /**
     * Uploads an image for a specific product.
     * Consumes multipart/form-data.
     */
    @PostMapping(value = "/{productId}/images", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<ProductResponseDto> uploadImage(
            @PathVariable Long productId,
            @RequestParam("file") MultipartFile file
    ) {
        ProductResponseDto responseDto = productImageService.uploadProductImage(productId, file);
        return new ResponseEntity<>(responseDto, HttpStatus.CREATED);
    }

    /**
     * Deletes a specific product image by its ID.
     */
    @DeleteMapping("/images/{imageId}")
    public ResponseEntity<Void> deleteImage(@PathVariable Long imageId) {
        productImageService.deleteProductImage(imageId);
        return ResponseEntity.noContent().build();
    }
}
