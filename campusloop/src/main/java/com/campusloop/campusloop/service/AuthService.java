package com.campusloop.campusloop.service;

import java.nio.charset.StandardCharsets;
import java.util.Locale;

import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import com.campusloop.campusloop.entity.Student;
import com.campusloop.campusloop.repository.StudentRepository;

@Service
public class AuthService {

    private final StudentRepository studentRepository;
    private final PasswordEncoder passwordEncoder;

    public AuthService(
            StudentRepository studentRepository,
            PasswordEncoder passwordEncoder) {
        this.studentRepository = studentRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Transactional
    public Student register(
            String fullName,
            String email,
            String password,
            String college,
            String phone,
            String location) {
        String normalizedEmail = email.trim().toLowerCase(Locale.ROOT);
        if (studentRepository.findByEmailIgnoreCase(normalizedEmail).isPresent()) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT, "An account with this email already exists.");
        }
        if (password.getBytes(StandardCharsets.UTF_8).length > 72) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Password exceeds the supported length.");
        }

        Student student = new Student();
        student.setFullName(fullName.trim());
        student.setEmail(normalizedEmail);
        student.setPasswordHash(passwordEncoder.encode(password));
        student.setCollege(cleanOptional(college));
        student.setPhone(cleanOptional(phone));
        student.setLocation(cleanOptional(location));
        return studentRepository.save(student);
    }

    @Transactional(readOnly = true)
    public Student getStudent(Long id) {
        return studentRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Student account not found."));
    }

    @Transactional
    public void changePassword(
            Long studentId, String currentPassword, String newPassword) {
        Student student = getStudent(studentId);
        String currentHash = student.getPasswordHash();

        if (currentHash == null || !passwordEncoder.matches(currentPassword, currentHash)) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Current password is incorrect.");
        }
        if (newPassword.getBytes(StandardCharsets.UTF_8).length > 72) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "New password exceeds the supported length.");
        }
        if (passwordEncoder.matches(newPassword, currentHash)) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Choose a password different from your current one.");
        }

        student.setPasswordHash(passwordEncoder.encode(newPassword));
        studentRepository.save(student);
    }

    private String cleanOptional(String value) {
        return value == null || value.isBlank() ? null : value.trim();
    }
}
