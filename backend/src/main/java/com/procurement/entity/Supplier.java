package com.procurement.entity;

import jakarta.persistence.*;
import java.time.Instant;

@Entity @Table(name = "suppliers")
public class Supplier {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY) @Column(name = "supplier_id") private Long id;
    @Column(name = "supplier_code", nullable = false, unique = true, length = 50) private String supplierCode;
    @Column(name = "company_name", nullable = false, length = 150) private String companyName;
    @Column(name = "contact_person", nullable = false, length = 150) private String contactPerson;
    @Column(nullable = false, unique = true, length = 255) private String email;
    @Column(nullable = false, length = 30) private String phone;
    @Column(nullable = false, length = 500) private String address;
    @Column(nullable = false, length = 100) private String city;
    @Enumerated(EnumType.STRING) @Column(nullable = false, length = 20) private Status status = Status.ACTIVE;
    @Column(name="created_at", insertable=false, updatable=false) private Instant createdAt;
    @Column(name="updated_at", insertable=false, updatable=false) private Instant updatedAt;
    public enum Status { ACTIVE, INACTIVE }
    public Long getId(){return id;} public void setId(Long v){id=v;}
    public String getSupplierCode(){return supplierCode;} public void setSupplierCode(String v){supplierCode=v;}
    public String getCompanyName(){return companyName;} public void setCompanyName(String v){companyName=v;}
    public String getContactPerson(){return contactPerson;} public void setContactPerson(String v){contactPerson=v;}
    public String getEmail(){return email;} public void setEmail(String v){email=v;}
    public String getPhone(){return phone;} public void setPhone(String v){phone=v;}
    public String getAddress(){return address;} public void setAddress(String v){address=v;}
    public String getCity(){return city;} public void setCity(String v){city=v;}
    public Status getStatus(){return status;} public void setStatus(Status v){status=v;}
    public Instant getCreatedAt(){return createdAt;} public Instant getUpdatedAt(){return updatedAt;}
}
