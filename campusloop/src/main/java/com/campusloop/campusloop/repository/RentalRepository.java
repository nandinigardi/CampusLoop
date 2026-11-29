package com.campusloop.campusloop.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.campusloop.campusloop.entity.Rental;

@Repository
public interface RentalRepository extends JpaRepository<Rental, Long> {

    // Find rentals of a particular student
    List<Rental> findByRenterId(Long renterId);

    // Find rentals owned by a particular student
    List<Rental> findByOwnerId(Long ownerId);

    // Find rental records for a product
    List<Rental> findByProductId(Long productId);

    // Find rentals by status
    List<Rental> findByStatus(String status);
}