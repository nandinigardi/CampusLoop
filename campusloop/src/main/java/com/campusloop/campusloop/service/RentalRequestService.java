package com.campusloop.campusloop.service;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.temporal.ChronoUnit;
import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.security.access.AccessDeniedException;

import com.campusloop.campusloop.entity.*;
import com.campusloop.campusloop.repository.*;

@Service
public class RentalRequestService {

    private final RentalRequestRepository requestRepository;
    private final RentalRepository rentalRepository;
    private final ProductRepository productRepository;
    private final StudentRepository studentRepository;

    public RentalRequestService(
            RentalRequestRepository requestRepository,
            RentalRepository rentalRepository,
            ProductRepository productRepository,
            StudentRepository studentRepository) {

        this.requestRepository = requestRepository;
        this.rentalRepository = rentalRepository;
        this.productRepository = productRepository;
        this.studentRepository = studentRepository;
    }

    // Create a new rental request
    public RentalRequest addRequest(RentalRequest request, Long requesterId) {

        Product product = productRepository.findById(
            request.getProduct().getId()
        ).orElseThrow(() ->
            new IllegalArgumentException("Product not found"));

        Student requester = studentRepository.findById(
            requesterId
        ).orElseThrow(() ->
            new IllegalArgumentException("Student not found"));

        if (!"Available".equals(product.getAvailability())) {
            throw new IllegalStateException("Product is not available");
        }

        if (product.getOwner().getId().equals(requester.getId())) {
            throw new IllegalArgumentException(
                "You cannot rent your own product");
        }

        LocalDate start = request.getStartDate();
        LocalDate end = request.getEndDate();

        if (start == null || end == null ||
            start.isBefore(LocalDate.now()) ||
            !end.isAfter(start)) {

            throw new IllegalArgumentException("Invalid rental dates");
        }

        int days = (int) ChronoUnit.DAYS.between(start, end);

        BigDecimal amount = product.getPricePerDay()
            .multiply(BigDecimal.valueOf(days));

        request.setProduct(product);
        request.setRequester(requester);
        request.setOwner(product.getOwner());
        request.setDays(days);
        request.setAmount(amount);
        request.setStatus("Pending");

        return requestRepository.save(request);
    }

    // Get all rental requests
    public List<RentalRequest> getAllRequests() {
        return requestRepository.findAll();
    }

    // Get request by ID
    public RentalRequest getRequestById(Long id) {
        return requestRepository.findById(id).orElse(null);
    }

    // Get requests received by an owner
    public List<RentalRequest> getRequestsByOwner(Long ownerId) {
        return requestRepository.findByOwnerId(ownerId);
    }

    // Get requests sent by a student
    public List<RentalRequest> getRequestsByRequester(Long requesterId) {
        return requestRepository.findByRequesterId(requesterId);
    }

    // Get requests for a particular product
    public List<RentalRequest> getRequestsByProduct(Long productId) {
        return requestRepository.findByProductId(productId);
    }

    // Filter requests by status
    public List<RentalRequest> getRequestsByStatus(String status) {
        return requestRepository.findByStatus(status);
    }

    // Accept or reject a rental request
    @Transactional
    public RentalRequest updateRequestStatus(Long id, String status, Long ownerId) {

        RentalRequest request = requestRepository.findById(id)
            .orElse(null);

        if (request == null) {
            return null;
        }

        if (!request.getOwner().getId().equals(ownerId)) {
            throw new AccessDeniedException("Only the listing owner can process this request.");
        }

        if (!"Pending".equals(request.getStatus())) {
            throw new IllegalStateException(
                "Request is already processed");
        }

        if ("Rejected".equals(status)) {
            request.setStatus("Rejected");
            return requestRepository.save(request);
        }

        if (!"Accepted".equals(status)) {
            throw new IllegalArgumentException(
                "Invalid request status");
        }

        Product product = request.getProduct();

        if (!"Available".equals(product.getAvailability())) {
            throw new IllegalStateException(
                "Product is not available");
        }

        LocalDate startDate = request.getStartDate();
        LocalDate endDate = request.getEndDate();

        if (startDate == null || endDate == null ||
            !endDate.isAfter(startDate) ||
            startDate.isBefore(LocalDate.now())) {

            throw new IllegalArgumentException(
                "Invalid rental dates");
        }

        int days = (int) ChronoUnit.DAYS.between(
            startDate, endDate);

        BigDecimal price = product.getPricePerDay();

        BigDecimal totalCost = price.multiply(
            BigDecimal.valueOf(days));
        
        List<Rental> existingRentals =
        	    rentalRepository.findByProductId(product.getId());

        	boolean hasOverlap = existingRentals.stream()
        	    .anyMatch(existing ->

        	        ("Upcoming".equals(existing.getStatus()) ||
        	         "Active".equals(existing.getStatus())) &&

        	        startDate.isBefore(existing.getEndDate()) &&
        	        endDate.isAfter(existing.getStartDate())
        	    );

        	if (hasOverlap) {
        	    throw new IllegalStateException(
        	        "Product is already booked for these dates");
        	}

        Rental rental = new Rental();

        rental.setRequest(request);
        rental.setProduct(product);
        rental.setRenter(request.getRequester());
        rental.setOwner(request.getOwner());
        rental.setStartDate(startDate);
        rental.setEndDate(endDate);
        rental.setDays(days);
        rental.setPricePerDay(price);
        rental.setTotalCost(totalCost);
        rental.setDeposit(product.getDeposit());
        rental.setStatus("Upcoming");

        request.setAmount(totalCost);
        request.setDays(days);
        request.setStatus("Accepted");

        product.setAvailability("Rented");

        rentalRepository.save(rental);
        productRepository.save(product);
        requestRepository.save(request);

        return request;
    }

    // Delete a rental request
    public void deleteRequest(Long id, Long studentId) {
        RentalRequest request = requestRepository.findById(id)
            .orElseThrow(() -> new IllegalArgumentException("Rental request not found"));
        if (!request.getOwner().getId().equals(studentId)
                && !request.getRequester().getId().equals(studentId)) {
            throw new AccessDeniedException("You cannot delete this rental request.");
        }
        requestRepository.delete(request);
    }
}