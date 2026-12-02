package com.procurement.repository;
import com.procurement.entity.Quotation;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
public interface QuotationRepository extends JpaRepository<Quotation,Long> {
 boolean existsByQuotationNumberIgnoreCase(String number);
 List<Quotation> findByRequisitionId(Long requisitionId);
 long countByStatus(Quotation.Status status);
}
