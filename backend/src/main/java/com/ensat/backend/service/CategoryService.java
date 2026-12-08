package com.ensat.backend.service;

import com.ensat.backend.dto.request.CategoryRequest;
import com.ensat.backend.dto.response.CategoryResponse;

import java.util.List;

public interface CategoryService {

    CategoryResponse create(CategoryRequest request);

    CategoryResponse update(Long id, CategoryRequest request);

    CategoryResponse getById(Long id);

    List<CategoryResponse> getAll(boolean activeOnly);
}
