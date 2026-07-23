package com.sanjeev.ecommerce_API.service;

import com.sanjeev.ecommerce_API.dto.CategoryRequestDto;
import com.sanjeev.ecommerce_API.dto.CategoryResponseDto;
import java.util.List;

public interface CategoryService {
    CategoryResponseDto createCategory(CategoryRequestDto requestDto);
    List<CategoryResponseDto> getAllCategories();
    CategoryResponseDto getCategoryById(Long id);
    CategoryResponseDto updateCategory(Long id, CategoryRequestDto requestDto);
    void deleteCategory(Long id);
}
