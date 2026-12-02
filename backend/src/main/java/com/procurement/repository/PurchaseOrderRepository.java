package com.procurement.repository;
import com.procurement.entity.PurchaseOrder;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;
public interface PurchaseOrderRepository extends JpaRepository<PurchaseOrder,Long> {
 boolean existsByPoNumberIgnoreCase(String number); boolean existsByRequisitionId(Long requisitionId);
 Optional<PurchaseOrder> findByRequisitionId(Long requisitionId);
 long countByStatus(PurchaseOrder.Status status);
 List<PurchaseOrder> findTop5ByOrderByOrderDateDesc();
 List<PurchaseOrder> findByExpectedDeliveryDateBeforeAndStatusNotInOrderByExpectedDeliveryDateAscIdAsc(
         java.time.LocalDate date, java.util.Collection<PurchaseOrder.Status> statuses);
 List<PurchaseOrder> findByExpectedDeliveryDateBetweenAndStatusNotInOrderByExpectedDeliveryDateAscIdAsc(
         java.time.LocalDate start, java.time.LocalDate end, java.util.Collection<PurchaseOrder.Status> statuses);
 @org.springframework.data.jpa.repository.Query("select sum(o.totalAmount) from PurchaseOrder o")
 java.math.BigDecimal sumTotalAmount();
}
