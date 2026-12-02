package com.procurement.entity;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;

@Entity @Table(name="purchase_orders", uniqueConstraints=@UniqueConstraint(name="uq_po_requisition", columnNames="requisition_id"))
public class PurchaseOrder {
    @Id @GeneratedValue(strategy=GenerationType.IDENTITY) @Column(name="purchase_order_id") private Long id;
    @Column(name="po_number", nullable=false, unique=true, length=50) private String poNumber;
    @ManyToOne(fetch=FetchType.LAZY, optional=false) @JoinColumn(name="supplier_id", nullable=false) private Supplier supplier;
    @ManyToOne(fetch=FetchType.LAZY, optional=false) @JoinColumn(name="requisition_id", nullable=false) private PurchaseRequisition requisition;
    @OneToOne(fetch=FetchType.LAZY, optional=false) @JoinColumn(name="quotation_id", nullable=false, unique=true) private Quotation quotation;
    @Column(name="order_date", nullable=false) private LocalDate orderDate;
    @Column(name="expected_delivery_date") private LocalDate expectedDeliveryDate;
    @Column(name="total_amount", nullable=false, precision=15, scale=2) private BigDecimal totalAmount;
    @Enumerated(EnumType.STRING) @Column(nullable=false, length=30) private Status status=Status.DRAFT;
    @Column(length=1000) private String remarks;
    @Column(name="created_at", insertable=false, updatable=false) private Instant createdAt;
    @Column(name="updated_at", insertable=false, updatable=false) private Instant updatedAt;
    public enum Status { DRAFT, APPROVED, ISSUED, PARTIALLY_RECEIVED, RECEIVED, CANCELLED }
    public Long getId(){return id;} public void setId(Long v){id=v;}
    public String getPoNumber(){return poNumber;} public void setPoNumber(String v){poNumber=v;}
    public Supplier getSupplier(){return supplier;} public void setSupplier(Supplier v){supplier=v;}
    public PurchaseRequisition getRequisition(){return requisition;} public void setRequisition(PurchaseRequisition v){requisition=v;}
    public Quotation getQuotation(){return quotation;} public void setQuotation(Quotation v){quotation=v;}
    public LocalDate getOrderDate(){return orderDate;} public void setOrderDate(LocalDate v){orderDate=v;}
    public LocalDate getExpectedDeliveryDate(){return expectedDeliveryDate;} public void setExpectedDeliveryDate(LocalDate v){expectedDeliveryDate=v;}
    public BigDecimal getTotalAmount(){return totalAmount;} public void setTotalAmount(BigDecimal v){totalAmount=v;}
    public Status getStatus(){return status;} public void setStatus(Status v){status=v;}
    public String getRemarks(){return remarks;} public void setRemarks(String v){remarks=v;}
    public Instant getCreatedAt(){return createdAt;} public Instant getUpdatedAt(){return updatedAt;}
}
