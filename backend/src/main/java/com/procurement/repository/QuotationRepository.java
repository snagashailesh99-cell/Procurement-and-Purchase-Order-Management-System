package com.procurement.repository;
import com.procurement.entity.Quotation;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import java.util.List;
import java.util.Optional;
public interface QuotationRepository extends JpaRepository<Quotation,Long> {
 boolean existsByQuotationNumberIgnoreCase(String number);
 List<Quotation> findByRequisitionId(Long requisitionId);
 @Query("select q.requisition.id from Quotation q where q.id = :id")
 Optional<Long> findRequisitionId(long id);
 @Lock(LockModeType.PESSIMISTIC_WRITE)
 @Query("select q from Quotation q where q.requisition.id = :requisitionId order by q.id")
 List<Quotation> lockByRequisitionId(long requisitionId);
 List<Quotation> findBySupplierIdOrderByQuotationDateDescIdDesc(Long supplierId);
 long countByStatus(Quotation.Status status);
}
