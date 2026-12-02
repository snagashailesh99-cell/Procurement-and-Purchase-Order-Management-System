package com.procurement.repository;
import com.procurement.entity.PurchaseRequisition;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
public interface PurchaseRequisitionRepository extends JpaRepository<PurchaseRequisition,Long> {
 boolean existsByRequestNumberIgnoreCase(String number);
 List<PurchaseRequisition> findByStatus(PurchaseRequisition.Status status);
 @org.springframework.data.jpa.repository.Query("""
         select count(r) from PurchaseRequisition r
         where r.status = com.procurement.entity.PurchaseRequisition.Status.APPROVED
           and not exists (select o.id from PurchaseOrder o where o.requisition = r)
         """)
 long countApprovedWithoutOrder();
 long countByStatus(PurchaseRequisition.Status status);
 List<PurchaseRequisition> findTop5ByOrderByRequestDateDesc();
}
