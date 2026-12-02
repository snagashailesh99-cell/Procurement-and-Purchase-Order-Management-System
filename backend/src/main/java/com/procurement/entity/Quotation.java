package com.procurement.entity;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;

@Entity @Table(name="quotations")
public class Quotation {
    @Id @GeneratedValue(strategy=GenerationType.IDENTITY) @Column(name="quotation_id") private Long id;
    @Column(name="quotation_number", nullable=false, unique=true, length=50) private String quotationNumber;
    @ManyToOne(fetch=FetchType.LAZY, optional=false) @JoinColumn(name="requisition_id", nullable=false) private PurchaseRequisition requisition;
    @ManyToOne(fetch=FetchType.LAZY, optional=false) @JoinColumn(name="supplier_id", nullable=false) private Supplier supplier;
    @Column(name="quotation_date", nullable=false) private LocalDate quotationDate;
    @Column(name="validity_date", nullable=false) private LocalDate validityDate;
    @Column(name="quoted_amount", nullable=false, precision=15, scale=2) private BigDecimal quotedAmount;
    @Column(name="delivery_days", nullable=false) private Integer deliveryDays;
    @Enumerated(EnumType.STRING) @Column(nullable=false, length=20) private Status status=Status.PENDING;
    @Column(length=1000) private String remarks;
    @Column(name="created_at", insertable=false, updatable=false) private Instant createdAt;
    @Column(name="updated_at", insertable=false, updatable=false) private Instant updatedAt;
    public enum Status { PENDING, ACCEPTED, REJECTED, EXPIRED }
    public Long getId(){return id;} public void setId(Long v){id=v;}
    public String getQuotationNumber(){return quotationNumber;} public void setQuotationNumber(String v){quotationNumber=v;}
    public PurchaseRequisition getRequisition(){return requisition;} public void setRequisition(PurchaseRequisition v){requisition=v;}
    public Supplier getSupplier(){return supplier;} public void setSupplier(Supplier v){supplier=v;}
    public LocalDate getQuotationDate(){return quotationDate;} public void setQuotationDate(LocalDate v){quotationDate=v;}
    public LocalDate getValidityDate(){return validityDate;} public void setValidityDate(LocalDate v){validityDate=v;}
    public BigDecimal getQuotedAmount(){return quotedAmount;} public void setQuotedAmount(BigDecimal v){quotedAmount=v;}
    public Integer getDeliveryDays(){return deliveryDays;} public void setDeliveryDays(Integer v){deliveryDays=v;}
    public Status getStatus(){return status;} public void setStatus(Status v){status=v;}
    public String getRemarks(){return remarks;} public void setRemarks(String v){remarks=v;}
    public Instant getCreatedAt(){return createdAt;} public Instant getUpdatedAt(){return updatedAt;}
}
