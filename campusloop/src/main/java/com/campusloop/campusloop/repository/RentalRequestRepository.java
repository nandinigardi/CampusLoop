package com.campusloop.campusloop.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.campusloop.campusloop.entity.RentalRequest;

@Repository
public interface RentalRequestRepository
        extends JpaRepository<RentalRequest, Long> {

    // Find requests received by a product owner
    List<RentalRequest> findByOwnerId(Long ownerId);

    // Find requests sent by a student
    List<RentalRequest> findByRequesterId(Long requesterId);

    // Find requests for a particular product
    List<RentalRequest> findByProductId(Long productId);

    // Find requests by status
    List<RentalRequest> findByStatus(String status);
}