package com.campusloop.campusloop.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import com.campusloop.campusloop.entity.Product;
import com.campusloop.campusloop.security.CampusLoopUserDetails;
import com.campusloop.campusloop.service.ProductService;

@RestController
@RequestMapping("/api/products")
public class ProductController {

    private final ProductService productService;

    public ProductController(ProductService productService) {
        this.productService = productService;
    }

    @PostMapping
    public Product addProduct(
            @RequestBody Product product,
            @AuthenticationPrincipal CampusLoopUserDetails user) {
        return productService.addProduct(product, user.getStudentId());
    }

    @GetMapping
    public List<Product> getAllProducts() {
        return productService.getAllProducts();
    }

    @GetMapping("/{id}")
    public Product getProductById(@PathVariable Long id) {
        return productService.getProductById(id);
    }

    @GetMapping("/mine")
    public List<Product> getMyProducts(
            @AuthenticationPrincipal CampusLoopUserDetails user) {
        return productService.getProductsByOwner(user.getStudentId());
    }

    @GetMapping("/category/{categoryId}")
    public List<Product> getProductsByCategory(@PathVariable Long categoryId) {
        return productService.getProductsByCategory(categoryId);
    }

    @GetMapping("/availability/{availability}")
    public List<Product> getProductsByAvailability(@PathVariable String availability) {
        return productService.getProductsByAvailability(availability);
    }

    @PutMapping("/{id}")
    public Product updateProduct(
            @PathVariable Long id,
            @RequestBody Product product,
            @AuthenticationPrincipal CampusLoopUserDetails user) {
        Product updated = productService.updateProduct(id, product, user.getStudentId());
        if (updated == null) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Product not found.");
        }
        return updated;
    }

    @DeleteMapping("/{id}")
    public String deleteProduct(
            @PathVariable Long id,
            @AuthenticationPrincipal CampusLoopUserDetails user) {
        try {
            productService.deleteProduct(id, user.getStudentId());
        } catch (IllegalArgumentException exception) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Product not found.");
        }
        return "Product deleted successfully!";
    }
}