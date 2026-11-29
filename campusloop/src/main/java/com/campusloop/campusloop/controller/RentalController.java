package com.campusloop.campusloop.controller;

import java.util.List;

import org.springframework.web.bind.annotation.*;

import com.campusloop.campusloop.entity.Rental;
import com.campusloop.campusloop.service.RentalService;

@RestController
@RequestMapping("/api/rentals")
@CrossOrigin(origins = "*")
public class RentalController {

    private final RentalService rentalService;

    public RentalController(RentalService rentalService) {
        this.rentalService = rentalService;
    }

    @GetMapping
    public List<Rental> getAllRentals() {
        return rentalService.getAllRentals();
    }

    @GetMapping("/{id}")
    public Rental getRentalById(@PathVariable Long id) {
        return rentalService.getRentalById(id);
    }

    @GetMapping("/renter/{renterId}")
    public List<Rental> getRentalsByRenter(@PathVariable Long renterId) {
        return rentalService.getRentalsByRenter(renterId);
    }

    @GetMapping("/owner/{ownerId}")
    public List<Rental> getRentalsByOwner(@PathVariable Long ownerId) {
        return rentalService.getRentalsByOwner(ownerId);
    }

    @GetMapping("/product/{productId}")
    public List<Rental> getRentalsByProduct(@PathVariable Long productId) {
        return rentalService.getRentalsByProduct(productId);
    }

    @GetMapping("/status/{status}")
    public List<Rental> getRentalsByStatus(@PathVariable String status) {
        return rentalService.getRentalsByStatus(status);
    }

    @PutMapping("/{id}/status")
    public Rental updateRentalStatus(
            @PathVariable Long id,
            @RequestParam String status) {
        return rentalService.updateRentalStatus(id, status);
    }

    @DeleteMapping("/{id}")
    public String deleteRental(@PathVariable Long id) {
        rentalService.deleteRental(id);
        return "Rental deleted successfully!";
    }
}