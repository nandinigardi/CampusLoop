package com.campusloop.campusloop.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.campusloop.campusloop.entity.Product;

@Repository
public interface ProductRepository extends JpaRepository<Product, Long> {

    // Find products listed by a particular student
    List<Product> findByOwnerId(Long ownerId);

    // Find products belonging to a particular category
    List<Product> findByCategoryId(Long categoryId);

    // Find products by availability status
    List<Product> findByAvailability(String availability);
}