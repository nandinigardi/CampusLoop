package com.campusloop.campusloop.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import com.campusloop.campusloop.entity.RentalRequest;
import com.campusloop.campusloop.security.CampusLoopUserDetails;
import com.campusloop.campusloop.service.RentalRequestService;

@RestController
@RequestMapping("/api/requests")
public class RentalRequestController {

    private final RentalRequestService requestService;

    public RentalRequestController(RentalRequestService requestService) {
        this.requestService = requestService;
    }

    @PostMapping
    public RentalRequest addRequest(
            @RequestBody RentalRequest request,
            @AuthenticationPrincipal CampusLoopUserDetails user) {
        return requestService.addRequest(request, user.getStudentId());
    }

    @GetMapping("/{id}")
    public RentalRequest getRequestById(
            @PathVariable Long id,
            @AuthenticationPrincipal CampusLoopUserDetails user) {
        RentalRequest request = requestService.getRequestById(id);
        if (request == null) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Rental request not found.");
        }
        if (!request.getOwner().getId().equals(user.getStudentId())
                && !request.getRequester().getId().equals(user.getStudentId())) {
            throw new AccessDeniedException("You cannot view this rental request.");
        }
        return request;
    }

    @GetMapping("/owner")
    public List<RentalRequest> getRequestsByOwner(
            @AuthenticationPrincipal CampusLoopUserDetails user) {
        return requestService.getRequestsByOwner(user.getStudentId());
    }

    @GetMapping("/requester")
    public List<RentalRequest> getRequestsByRequester(
            @AuthenticationPrincipal CampusLoopUserDetails user) {
        return requestService.getRequestsByRequester(user.getStudentId());
    }

    @PutMapping("/{id}/status")
    public RentalRequest updateRequestStatus(
            @PathVariable Long id,
            @RequestParam String status,
            @AuthenticationPrincipal CampusLoopUserDetails user) {
        RentalRequest updated =
                requestService.updateRequestStatus(id, status, user.getStudentId());
        if (updated == null) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Rental request not found.");
        }
        return updated;
    }

    @DeleteMapping("/{id}")
    public String deleteRequest(
            @PathVariable Long id,
            @AuthenticationPrincipal CampusLoopUserDetails user) {
        try {
            requestService.deleteRequest(id, user.getStudentId());
        } catch (IllegalArgumentException exception) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Rental request not found.");
        }
        return "Rental request deleted successfully!";
    }
}