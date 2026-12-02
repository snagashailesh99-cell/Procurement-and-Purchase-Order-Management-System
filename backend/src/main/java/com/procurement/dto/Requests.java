package com.procurement.dto;

import jakarta.validation.constraints.*;
import java.math.BigDecimal;
import java.time.LocalDate;

public final class Requests {
 private Requests(){}
 public record SupplierInput(@NotBlank @Size(max=50) String supplierCode,@NotBlank @Size(max=150) String companyName,@NotBlank @Size(max=150) String contactPerson,@NotBlank @Email @Size(max=255) String email,@NotBlank @Size(max=30) @Pattern(regexp="(?=(?:[^0-9]*[0-9]){7,15}[^0-9]*$)[+]?[0-9(). -]+", message="must contain 7 to 15 digits and valid phone punctuation") String phone,@NotBlank @Size(max=500) String address,@NotBlank @Size(max=100) String city){}
 public record ProductInput(@NotBlank @Size(max=50) String sku,@NotBlank @Size(max=150) String productName,@Size(max=1000) String description,@NotBlank @Size(max=30) String unit,@NotNull @DecimalMin("0.00") @Digits(integer=13,fraction=2) BigDecimal standardPrice,boolean active){}
 public record RequisitionInput(@NotBlank @Size(max=50) String requestNumber,@NotNull LocalDate requestDate,@NotBlank @Size(max=100) String department,@NotBlank @Size(max=150) String requestedBy,@NotNull LocalDate requiredDate,@NotNull @Positive Long productId,@NotNull @Positive Integer quantity,@NotNull @DecimalMin("0.00") @Digits(integer=13,fraction=2) BigDecimal estimatedPrice,@Size(max=1000) String remarks){}
 public record QuotationInput(@NotBlank @Size(max=50) String quotationNumber,@NotNull @Positive Long requisitionId,@NotNull @Positive Long supplierId,@NotNull LocalDate quotationDate,@NotNull LocalDate validityDate,@NotNull @DecimalMin("0.00") @Digits(integer=13,fraction=2) BigDecimal quotedAmount,@NotNull @Positive Integer deliveryDays,@Size(max=1000) String remarks){}
 public record PurchaseOrderInput(@NotBlank @Size(max=50) String poNumber,@NotNull @Positive Long quotationId,@NotNull LocalDate orderDate,LocalDate expectedDeliveryDate,@Size(max=1000) String remarks){}
 public record StatusInput(@NotNull String status){}
}
