package com.campusloop.campusloop.service;

import java.util.List;

import org.springframework.stereotype.Service;

import com.campusloop.campusloop.entity.Product;
import com.campusloop.campusloop.entity.Student;
import com.campusloop.campusloop.entity.Category;

import com.campusloop.campusloop.repository.ProductRepository;
import com.campusloop.campusloop.repository.StudentRepository;
import com.campusloop.campusloop.repository.CategoryRepository;

@Service
public class ProductService {

    private final ProductRepository productRepository;
    private final StudentRepository studentRepository;
    private final CategoryRepository categoryRepository;

    public ProductService(
            ProductRepository productRepository,
            StudentRepository studentRepository,
            CategoryRepository categoryRepository) {

        this.productRepository = productRepository;
        this.studentRepository = studentRepository;
        this.categoryRepository = categoryRepository;
    }

    // Add Product
    public Product addProduct(Product product) {

        if (product.getOwner() == null ||
            product.getOwner().getId() == null) {
            throw new IllegalArgumentException("Owner ID is required");
        }

        if (product.getCategory() == null ||
            product.getCategory().getId() == null) {
            throw new IllegalArgumentException("Category ID is required");
        }

        Student owner = studentRepository.findById(
            product.getOwner().getId()
        ).orElseThrow(() ->
            new IllegalArgumentException("Student not found"));

        Category category = categoryRepository.findById(
            product.getCategory().getId()
        ).orElseThrow(() ->
            new IllegalArgumentException("Category not found"));

        product.setOwner(owner);
        product.setCategory(category);

        return productRepository.save(product);
    }

    // Get All Products
    public List<Product> getAllProducts() {
        return productRepository.findAll();
    }

    // Get Product By ID
    public Product getProductById(Long id) {
        return productRepository.findById(id).orElse(null);
    }

    // Get Products By Owner
    public List<Product> getProductsByOwner(Long ownerId) {
        return productRepository.findByOwnerId(ownerId);
    }

    // Get Products By Category
    public List<Product> getProductsByCategory(Long categoryId) {
        return productRepository.findByCategoryId(categoryId);
    }

    // Get Products By Availability
    public List<Product> getProductsByAvailability(String availability) {
        return productRepository.findByAvailability(availability);
    }

    // Update Product
    public Product updateProduct(Long id, Product product) {

        Product existingProduct = productRepository.findById(id)
            .orElse(null);

        if (existingProduct == null) {
            return null;
        }

        if (product.getOwner() == null ||
            product.getOwner().getId() == null) {
            throw new IllegalArgumentException("Owner ID is required");
        }

        if (product.getCategory() == null ||
            product.getCategory().getId() == null) {
            throw new IllegalArgumentException("Category ID is required");
        }

        Student owner = studentRepository.findById(
            product.getOwner().getId()
        ).orElseThrow(() ->
            new IllegalArgumentException("Student not found"));

        Category category = categoryRepository.findById(
            product.getCategory().getId()
        ).orElseThrow(() ->
            new IllegalArgumentException("Category not found"));

        existingProduct.setName(product.getName());
        existingProduct.setDescription(product.getDescription());
        existingProduct.setOwner(owner);
        existingProduct.setCategory(category);
        existingProduct.setPricePerDay(product.getPricePerDay());
        existingProduct.setDeposit(product.getDeposit());
        existingProduct.setAvailability(product.getAvailability());
        existingProduct.setLocation(product.getLocation());
        existingProduct.setImageUrl(product.getImageUrl());

        return productRepository.save(existingProduct);
    }

    // Delete Product
    public void deleteProduct(Long id) {
        productRepository.deleteById(id);
    }
}