package com.procurement.entity;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;

@Entity @Table(name="purchase_requisitions")
public class PurchaseRequisition {
    @Id @GeneratedValue(strategy=GenerationType.IDENTITY) @Column(name="requisition_id") private Long id;
    @Column(name="request_number", nullable=false, unique=true, length=50) private String requestNumber;
    @Column(name="request_date", nullable=false) private LocalDate requestDate;
    @Column(nullable=false, length=100) private String department;
    @Column(name="requested_by", nullable=false, length=150) private String requestedBy;
    @Column(name="required_date", nullable=false) private LocalDate requiredDate;
    @ManyToOne(fetch=FetchType.LAZY, optional=false) @JoinColumn(name="product_id", nullable=false) private Product product;
    @Column(nullable=false) private Integer quantity;
    @Column(name="estimated_price", nullable=false, precision=15, scale=2) private BigDecimal estimatedPrice;
    @Enumerated(EnumType.STRING) @Column(nullable=false, length=20) private Status status=Status.DRAFT;
    @Column(length=1000) private String remarks;
    @Column(name="created_at", insertable=false, updatable=false) private Instant createdAt;
    @Column(name="updated_at", insertable=false, updatable=false) private Instant updatedAt;
    public enum Status { DRAFT, SUBMITTED, APPROVED, REJECTED, CANCELLED }
    public Long getId(){return id;} public void setId(Long v){id=v;}
    public String getRequestNumber(){return requestNumber;} public void setRequestNumber(String v){requestNumber=v;}
    public LocalDate getRequestDate(){return requestDate;} public void setRequestDate(LocalDate v){requestDate=v;}
    public String getDepartment(){return department;} public void setDepartment(String v){department=v;}
    public String getRequestedBy(){return requestedBy;} public void setRequestedBy(String v){requestedBy=v;}
    public LocalDate getRequiredDate(){return requiredDate;} public void setRequiredDate(LocalDate v){requiredDate=v;}
    public Product getProduct(){return product;} public void setProduct(Product v){product=v;}
    public Integer getQuantity(){return quantity;} public void setQuantity(Integer v){quantity=v;}
    public BigDecimal getEstimatedPrice(){return estimatedPrice;} public void setEstimatedPrice(BigDecimal v){estimatedPrice=v;}
    public Status getStatus(){return status;} public void setStatus(Status v){status=v;}
    public String getRemarks(){return remarks;} public void setRemarks(String v){remarks=v;}
    public Instant getCreatedAt(){return createdAt;} public Instant getUpdatedAt(){return updatedAt;}
}
