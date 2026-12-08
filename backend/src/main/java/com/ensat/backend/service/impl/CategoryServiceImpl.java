package com.ensat.backend.service.impl;

import com.ensat.backend.dto.request.CategoryRequest;
import com.ensat.backend.dto.response.CategoryResponse;
import com.ensat.backend.exception.ConflictException;
import com.ensat.backend.exception.ResourceNotFoundException;
import com.ensat.backend.mapper.CategoryMapper;
import com.ensat.backend.model.Category;
import com.ensat.backend.repository.CategoryRepository;
import com.ensat.backend.service.CategoryService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class CategoryServiceImpl implements CategoryService {

    private final CategoryRepository categoryRepository;
    private final CategoryMapper categoryMapper;

    @Override
    @Transactional
    public CategoryResponse create(CategoryRequest request) {
        String name = request.name().trim();
        if (categoryRepository.existsByName(name)) {
            throw new ConflictException("Une catégorie avec ce nom existe déjà");
        }
        Category category = Category.builder()
                .name(name)
                .active(request.active() == null || request.active())
                .build();
        return categoryMapper.toResponse(categoryRepository.save(category));
    }

    @Override
    @Transactional
    public CategoryResponse update(Long id, CategoryRequest request) {
        Category category = findOrThrow(id);
        String name = request.name().trim();
        categoryRepository.findByName(name)
                .filter(other -> !other.getId().equals(id))
                .ifPresent(other -> {
                    throw new ConflictException("Une catégorie avec ce nom existe déjà");
                });
        category.setName(name);
        if (request.active() != null) {
            category.setActive(request.active());
        }
        return categoryMapper.toResponse(categoryRepository.save(category));
    }

    @Override
    @Transactional(readOnly = true)
    public CategoryResponse getById(Long id) {
        return categoryMapper.toResponse(findOrThrow(id));
    }

    @Override
    @Transactional(readOnly = true)
    public List<CategoryResponse> getAll(boolean activeOnly) {
        List<Category> list = activeOnly ? categoryRepository.findByActiveTrue() : categoryRepository.findAll();
        return list.stream().map(categoryMapper::toResponse).toList();
    }

    private Category findOrThrow(Long id) {
        return categoryRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Catégorie introuvable : " + id));
    }
}
