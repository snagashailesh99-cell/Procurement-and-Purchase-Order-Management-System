package com.procurement.repository;
import com.procurement.entity.PurchaseRequisition;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
public interface PurchaseRequisitionRepository extends JpaRepository<PurchaseRequisition,Long> {
 boolean existsByRequestNumberIgnoreCase(String number);
 List<PurchaseRequisition> findByStatus(PurchaseRequisition.Status status);
 long countByStatus(PurchaseRequisition.Status status);
 List<PurchaseRequisition> findTop5ByOrderByRequestDateDesc();
}
