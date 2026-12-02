package com.procurement.dto;

import com.procurement.entity.PurchaseOrder;
import com.procurement.entity.PurchaseRequisition;
import com.procurement.entity.Quotation;
import com.procurement.entity.Supplier;
import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;

public final class Responses {
    private Responses() {}

    public record SupplierResponse(
            Long id, String supplierCode, String companyName,
            String contactPerson, String email, String phone,
            String address, String city, Supplier.Status status,
            Instant createdAt, Instant updatedAt) {}

    public record ProductResponse(
            Long id, String sku, String productName,
            String description, String unit, BigDecimal standardPrice,
            boolean active, Instant createdAt, Instant updatedAt) {}

    public record RequisitionResponse(
            Long id, String requestNumber, LocalDate requestDate,
            String department, String requestedBy, LocalDate requiredDate,
            Long productId, String productName, int quantity,
            BigDecimal estimatedPrice, PurchaseRequisition.Status status, String remarks,
            Instant createdAt, Instant updatedAt) {}

    public record QuotationResponse(
            Long id, String quotationNumber, Long requisitionId,
            Long supplierId, String supplierName, LocalDate quotationDate,
            LocalDate validityDate, BigDecimal quotedAmount, int deliveryDays,
            Quotation.Status status, String remarks) {}

    public record PurchaseOrderResponse(
            Long id, String poNumber, Long supplierId,
            Long requisitionId, Long quotationId, LocalDate orderDate,
            LocalDate expectedDeliveryDate, BigDecimal totalAmount, PurchaseOrder.Status status,
            String remarks) {}
}
