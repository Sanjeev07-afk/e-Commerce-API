package com.sanjeev.ecommerce_API.service;

import com.sanjeev.ecommerce_API.dto.ProductResponseDto;
import org.springframework.web.multipart.MultipartFile;

public interface ProductImageService {
    ProductResponseDto uploadProductImage(Long productId, MultipartFile file);
    void deleteProductImage(Long imageId);
}
