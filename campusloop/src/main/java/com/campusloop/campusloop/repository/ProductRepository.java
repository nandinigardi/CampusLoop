package com.campusloop.campusloop.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import com.campusloop.campusloop.entity.Product;

public interface ProductRepository extends JpaRepository<Product, Long> {

}