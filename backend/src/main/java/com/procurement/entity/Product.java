package com.procurement.entity;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.Instant;

@Entity @Table(name="products")
public class Product {
    @Id @GeneratedValue(strategy=GenerationType.IDENTITY) @Column(name="product_id") private Long id;
    @Column(nullable=false, unique=true, length=50) private String sku;
    @Column(name="product_name", nullable=false, length=150) private String productName;
    @Column(length=1000) private String description;
    @Column(nullable=false, length=30) private String unit;
    @Column(name="standard_price", nullable=false, precision=15, scale=2) private BigDecimal standardPrice;
    @Column(nullable=false) private boolean active=true;
    @Column(name="created_at", insertable=false, updatable=false) private Instant createdAt;
    @Column(name="updated_at", insertable=false, updatable=false) private Instant updatedAt;
    public Long getId(){return id;} public void setId(Long v){id=v;}
    public String getSku(){return sku;} public void setSku(String v){sku=v;}
    public String getProductName(){return productName;} public void setProductName(String v){productName=v;}
    public String getDescription(){return description;} public void setDescription(String v){description=v;}
    public String getUnit(){return unit;} public void setUnit(String v){unit=v;}
    public BigDecimal getStandardPrice(){return standardPrice;} public void setStandardPrice(BigDecimal v){standardPrice=v;}
    public boolean isActive(){return active;} public void setActive(boolean v){active=v;}
    public Instant getCreatedAt(){return createdAt;} public Instant getUpdatedAt(){return updatedAt;}
}
