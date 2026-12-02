package com.procurement.controller;
import com.procurement.dto.Requests.*;
import com.procurement.dto.Responses.SupplierResponse; import com.procurement.service.ProcurementService; import com.procurement.service.ListFilters;
import jakarta.validation.Valid; import org.springframework.http.*; import org.springframework.web.bind.annotation.*; import java.util.*;
@RestController @RequestMapping("/api/suppliers")
public class SupplierController {private final ProcurementService s; public SupplierController(ProcurementService s){this.s=s;}
 @GetMapping public List<SupplierResponse> all(@RequestParam(required=false) String q,@RequestParam(required=false) String status,@RequestParam(required=false) String sort,@RequestParam(defaultValue="asc") String direction){return ListFilters.apply(s.suppliers(),q,status,sort,direction,SupplierResponse.class,"supplierCode","companyName","contactPerson","email","city");} @GetMapping("/{id}") public SupplierResponse one(@PathVariable long id){return s.supplier(id);}
 @PostMapping public ResponseEntity<SupplierResponse> create(@Valid @RequestBody SupplierInput d){return ResponseEntity.status(201).body(s.createSupplier(d));}
 @PutMapping("/{id}") public SupplierResponse update(@PathVariable long id,@Valid @RequestBody SupplierInput d){return s.updateSupplier(id,d);}
 @PatchMapping("/{id}/status") public SupplierResponse status(@PathVariable long id,@Valid @RequestBody StatusInput d){return s.supplierStatus(id,d.status());}
 @DeleteMapping("/{id}") public ResponseEntity<Void> delete(@PathVariable long id){s.deleteSupplier(id);return ResponseEntity.noContent().build();}}
