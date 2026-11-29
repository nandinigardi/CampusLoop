package com.campusloop.campusloop.entity;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "rentals")
public class Rental {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne
    @JoinColumn(name = "request_id", nullable = false, unique = true)
    private RentalRequest request;

    @ManyToOne
    @JoinColumn(name = "product_id", nullable = false)
    private Product product;

    @ManyToOne
    @JoinColumn(name = "renter_id", nullable = false)
    private Student renter;

    @ManyToOne
    @JoinColumn(name = "owner_id", nullable = false)
    private Student owner;

    @Column(name = "start_date", nullable = false)
    private LocalDate startDate;

    @Column(name = "end_date", nullable = false)
    private LocalDate endDate;

    private Integer days;

    @Column(name = "price_per_day")
    private BigDecimal pricePerDay;

    @Column(name = "total_cost")
    private BigDecimal totalCost;

    private BigDecimal deposit;

    private String status = "Upcoming";

    @Column(name = "created_at")
    private LocalDateTime createdAt;

    public Rental() {
    }

    @PrePersist
    public void onCreate() {
        createdAt = LocalDateTime.now();
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public RentalRequest getRequest() { return request; }
    public void setRequest(RentalRequest request) { this.request = request; }

    public Product getProduct() { return product; }
    public void setProduct(Product product) { this.product = product; }

    public Student getRenter() { return renter; }
    public void setRenter(Student renter) { this.renter = renter; }

    public Student getOwner() { return owner; }
    public void setOwner(Student owner) { this.owner = owner; }

    public LocalDate getStartDate() { return startDate; }
    public void setStartDate(LocalDate startDate) { this.startDate = startDate; }

    public LocalDate getEndDate() { return endDate; }
    public void setEndDate(LocalDate endDate) { this.endDate = endDate; }

    public Integer getDays() { return days; }
    public void setDays(Integer days) { this.days = days; }

    public BigDecimal getPricePerDay() { return pricePerDay; }
    public void setPricePerDay(BigDecimal pricePerDay) { this.pricePerDay = pricePerDay; }

    public BigDecimal getTotalCost() { return totalCost; }
    public void setTotalCost(BigDecimal totalCost) { this.totalCost = totalCost; }

    public BigDecimal getDeposit() { return deposit; }
    public void setDeposit(BigDecimal deposit) { this.deposit = deposit; }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }

    public LocalDateTime getCreatedAt() { return createdAt; }
}