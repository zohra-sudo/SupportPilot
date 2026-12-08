package com.ensat.backend.mapper;

import com.ensat.backend.dto.response.CategoryResponse;
import com.ensat.backend.model.Category;
import org.springframework.stereotype.Component;

@Component
public class CategoryMapper {

    public CategoryResponse toResponse(Category c) {
        return new CategoryResponse(c.getId(), c.getName(), c.isActive());
    }
}
