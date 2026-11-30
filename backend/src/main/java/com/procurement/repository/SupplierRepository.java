package com.procurement.repository;

import com.procurement.entity.Supplier;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.List;
import java.util.Optional;

public interface SupplierRepository extends JpaRepository<Supplier, Long> {
    boolean existsByEmailIgnoreCase(String email);
    boolean existsByEmailIgnoreCaseAndIdNot(String email, Long id);
    Optional<Supplier> findByEmailIgnoreCase(String email);
    List<Supplier> findByStatus(Supplier.Status status);
    @Query("select s from Supplier s where lower(s.name) like lower(concat('%', :search, '%')) or lower(s.email) like lower(concat('%', :search, '%'))")
    List<Supplier> search(@Param("search") String search);
}
