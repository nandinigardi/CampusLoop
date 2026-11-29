package com.campusloop.campusloop.service;

import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.campusloop.campusloop.entity.Rental;
import com.campusloop.campusloop.entity.Product;
import com.campusloop.campusloop.repository.RentalRepository;
import com.campusloop.campusloop.repository.ProductRepository;

@Service
public class RentalService {

    private final RentalRepository rentalRepository;
    private final ProductRepository productRepository;

    public RentalService(
            RentalRepository rentalRepository,
            ProductRepository productRepository) {

        this.rentalRepository = rentalRepository;
        this.productRepository = productRepository;
    }

    public List<Rental> getAllRentals() {
        return rentalRepository.findAll();
    }

    public Rental getRentalById(Long id) {
        return rentalRepository.findById(id).orElse(null);
    }

    public List<Rental> getRentalsByRenter(Long renterId) {
        return rentalRepository.findByRenterId(renterId);
    }

    public List<Rental> getRentalsByOwner(Long ownerId) {
        return rentalRepository.findByOwnerId(ownerId);
    }

    public List<Rental> getRentalsByProduct(Long productId) {
        return rentalRepository.findByProductId(productId);
    }

    public List<Rental> getRentalsByStatus(String status) {
        return rentalRepository.findByStatus(status);
    }

    @Transactional
    public Rental updateRentalStatus(Long id, String status) {

        Rental rental = rentalRepository.findById(id).orElse(null);

        if (rental == null) {
            return null;
        }

        if ("Completed".equals(rental.getStatus())) {
            throw new IllegalStateException(
                "Rental is already completed");
        }

        if ("Active".equals(status)) {

            if (!"Upcoming".equals(rental.getStatus())) {
                throw new IllegalStateException(
                    "Only upcoming rentals can become active");
            }

        } else if ("Completed".equals(status)) {

            if (!"Active".equals(rental.getStatus())) {
                throw new IllegalStateException(
                    "Only active rentals can be completed");
            }

        } else {
            throw new IllegalArgumentException(
                "Invalid rental status");
        }

        rental.setStatus(status);

        if ("Completed".equals(status)) {

            Product product = rental.getProduct();

            List<Rental> productRentals =
                rentalRepository.findByProductId(product.getId());

            boolean otherRentalExists = productRentals.stream()
                .anyMatch(other ->
                    !other.getId().equals(rental.getId()) &&
                    ("Active".equals(other.getStatus()) ||
                     "Upcoming".equals(other.getStatus()))
                );

            if (!otherRentalExists) {
                product.setAvailability("Available");
                productRepository.save(product);
            }
        }

        return rentalRepository.save(rental);
    }
    public void deleteRental(Long id) {
        rentalRepository.deleteById(id);
    }
}