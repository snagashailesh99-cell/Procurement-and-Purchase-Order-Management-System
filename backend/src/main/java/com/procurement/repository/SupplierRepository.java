package com.procurement.repository;
import com.procurement.entity.Supplier;
import org.springframework.data.jpa.repository.JpaRepository;
public interface SupplierRepository extends JpaRepository<Supplier,Long> {
 boolean existsBySupplierCodeIgnoreCase(String code); boolean existsByEmailIgnoreCase(String email);
 long countByStatus(Supplier.Status status);
}
