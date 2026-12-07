package com.campusloop.campusloop.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import com.campusloop.campusloop.entity.Rental;
import com.campusloop.campusloop.security.CampusLoopUserDetails;
import com.campusloop.campusloop.service.RentalService;

@RestController
@RequestMapping("/api/rentals")
public class RentalController {

    private final RentalService rentalService;

    public RentalController(RentalService rentalService) {
        this.rentalService = rentalService;
    }

    @GetMapping("/{id}")
    public Rental getRentalById(
            @PathVariable Long id,
            @AuthenticationPrincipal CampusLoopUserDetails user) {
        Rental rental = rentalService.getRentalById(id);
        if (rental == null) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Rental not found.");
        }
        if (!rental.getOwner().getId().equals(user.getStudentId())
                && !rental.getRenter().getId().equals(user.getStudentId())) {
            throw new AccessDeniedException("You cannot view this rental.");
        }
        return rental;
    }

    @GetMapping("/renter")
    public List<Rental> getRentalsByRenter(
            @AuthenticationPrincipal CampusLoopUserDetails user) {
        return rentalService.getRentalsByRenter(user.getStudentId());
    }

    @GetMapping("/owner")
    public List<Rental> getRentalsByOwner(
            @AuthenticationPrincipal CampusLoopUserDetails user) {
        return rentalService.getRentalsByOwner(user.getStudentId());
    }

    @PutMapping("/{id}/status")
    public Rental updateRentalStatus(
            @PathVariable Long id,
            @RequestParam String status,
            @AuthenticationPrincipal CampusLoopUserDetails user) {
        Rental updated =
                rentalService.updateRentalStatus(id, status, user.getStudentId());
        if (updated == null) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Rental not found.");
        }
        return updated;
    }

}