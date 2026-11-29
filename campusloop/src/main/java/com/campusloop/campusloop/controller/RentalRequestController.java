package com.campusloop.campusloop.controller;

import java.util.List;

import org.springframework.web.bind.annotation.*;

import com.campusloop.campusloop.entity.RentalRequest;
import com.campusloop.campusloop.service.RentalRequestService;

@RestController
@RequestMapping("/api/requests")
@CrossOrigin(origins = "*")
public class RentalRequestController {

    private final RentalRequestService requestService;

    public RentalRequestController(RentalRequestService requestService) {
        this.requestService = requestService;
    }

    @PostMapping
    public RentalRequest addRequest(@RequestBody RentalRequest request) {
        return requestService.addRequest(request);
    }

    @GetMapping
    public List<RentalRequest> getAllRequests() {
        return requestService.getAllRequests();
    }

    @GetMapping("/{id}")
    public RentalRequest getRequestById(@PathVariable Long id) {
        return requestService.getRequestById(id);
    }

    @GetMapping("/owner/{ownerId}")
    public List<RentalRequest> getRequestsByOwner(@PathVariable Long ownerId) {
        return requestService.getRequestsByOwner(ownerId);
    }

    @GetMapping("/requester/{requesterId}")
    public List<RentalRequest> getRequestsByRequester(@PathVariable Long requesterId) {
        return requestService.getRequestsByRequester(requesterId);
    }

    @GetMapping("/product/{productId}")
    public List<RentalRequest> getRequestsByProduct(@PathVariable Long productId) {
        return requestService.getRequestsByProduct(productId);
    }

    @GetMapping("/status/{status}")
    public List<RentalRequest> getRequestsByStatus(@PathVariable String status) {
        return requestService.getRequestsByStatus(status);
    }

    @PutMapping("/{id}/status")
    public RentalRequest updateRequestStatus(
            @PathVariable Long id,
            @RequestParam String status) {
        return requestService.updateRequestStatus(id, status);
    }

    @DeleteMapping("/{id}")
    public String deleteRequest(@PathVariable Long id) {
        requestService.deleteRequest(id);
        return "Rental request deleted successfully!";
    }
}