package com.campusloop.campusloop.config;

import java.util.List;

import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import com.campusloop.campusloop.entity.Category;
import com.campusloop.campusloop.repository.CategoryRepository;

@Component
public class CategoryDataInitializer implements CommandLineRunner {

    private final CategoryRepository categoryRepository;

    public CategoryDataInitializer(CategoryRepository categoryRepository) {
        this.categoryRepository = categoryRepository;
    }

    @Override
    public void run(String... args) {

        List<String> categories = List.of(
            "Electronics",
            "Books",
            "Bicycles",
            "Calculators",
            "Photography",
            "Audio"
        );

        for (String name : categories) {

            boolean exists = categoryRepository.findAll()
                .stream()
                .anyMatch(category -> category.getName().equals(name));

            if (!exists) {
                Category category = new Category();
                category.setName(name);
                categoryRepository.save(category);
            }
        }
    }
}