package com.campusloop.campusloop.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.campusloop.campusloop.entity.Student;

@Repository
public interface StudentRepository extends JpaRepository<Student, Long> {

    java.util.Optional<Student> findByEmailIgnoreCase(String email);

}