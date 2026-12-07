package com.campusloop.campusloop.controller;

import java.util.Locale;

import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

import com.campusloop.campusloop.entity.Student;
import com.campusloop.campusloop.repository.StudentRepository;
import com.campusloop.campusloop.security.CampusLoopUserDetails;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

@RestController
@RequestMapping("/api/students")
public class StudentController {

    private final StudentRepository studentRepository;

    public StudentController(StudentRepository studentRepository) {
        this.studentRepository = studentRepository;
    }

    @GetMapping("/me")
    public AuthController.StudentResponse getCurrentStudent(
            @AuthenticationPrincipal CampusLoopUserDetails user) {
        return AuthController.StudentResponse.from(findStudent(user.getStudentId()));
    }

    @PutMapping("/me")
    public AuthController.StudentResponse updateCurrentStudent(
            @Valid @RequestBody UpdateStudentRequest request,
            @AuthenticationPrincipal CampusLoopUserDetails user) {
        Student student = findStudent(user.getStudentId());
        String normalizedEmail = request.email().trim().toLowerCase(Locale.ROOT);
        studentRepository.findByEmailIgnoreCase(normalizedEmail)
                .filter(existing -> !existing.getId().equals(student.getId()))
                .ifPresent(existing -> {
                    throw new ResponseStatusException(
                            HttpStatus.CONFLICT, "An account with this email already exists.");
                });

        student.setFullName(request.fullName().trim());
        student.setEmail(normalizedEmail);
        student.setCollege(request.college().trim());
        student.setPhone(request.phone().trim());
        student.setLocation(request.location().trim());
        return AuthController.StudentResponse.from(studentRepository.save(student));
    }

    private Student findStudent(Long id) {
        return studentRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Student account not found."));
    }

    public record UpdateStudentRequest(
            @NotBlank @Size(max = 120) String fullName,
            @NotBlank @Email @Size(max = 254) String email,
            @NotBlank @Size(max = 200) String college,
            @NotBlank @Size(max = 40) String phone,
            @NotBlank @Size(max = 200) String location) {
    }
}
