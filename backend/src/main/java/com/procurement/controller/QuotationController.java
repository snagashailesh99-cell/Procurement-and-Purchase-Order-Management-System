package com.procurement.controller;
import com.procurement.dto.Requests.*;
import com.procurement.dto.Responses.QuotationResponse; import com.procurement.service.ProcurementService; import com.procurement.service.ListFilters; import jakarta.validation.Valid; import org.springframework.http.*; import org.springframework.web.bind.annotation.*; import java.util.*;
@RestController @RequestMapping("/api/quotations")
public class QuotationController {private final ProcurementService s; public QuotationController(ProcurementService s){this.s=s;}
 @GetMapping public List<QuotationResponse> all(@RequestParam(required=false) String q,@RequestParam(required=false) String status,@RequestParam(required=false) String sort,@RequestParam(defaultValue="asc") String direction){return ListFilters.apply(s.quotations(),q,status,sort,direction,QuotationResponse.class,"quotationNumber","supplierName","remarks");} @GetMapping("/{id}") public QuotationResponse one(@PathVariable long id){return s.quotation(id);}
 @GetMapping("/by-requisition/{requisitionId}") public List<QuotationResponse> forRequisition(@PathVariable long requisitionId){return s.quotationsFor(requisitionId);}
 @GetMapping("/by-supplier/{supplierId}")
 public List<QuotationResponse> forSupplier(@PathVariable long supplierId) {
     return s.quotationsForSupplier(supplierId);
 }
 @GetMapping("/compare/{requisitionId}") public List<QuotationResponse> compare(@PathVariable long requisitionId){return s.compare(requisitionId);}
 @PostMapping public ResponseEntity<QuotationResponse> create(@Valid @RequestBody QuotationInput d){return ResponseEntity.status(201).body(s.createQuotation(d));}
 @PutMapping("/{id}") public QuotationResponse update(@PathVariable long id,@Valid @RequestBody QuotationInput d){return s.updateQuotation(id,d);}
 @PatchMapping("/{id}/decision") public QuotationResponse decide(@PathVariable long id,@RequestParam String action){return s.decideQuotation(id,action);}
 @DeleteMapping("/{id}") public ResponseEntity<Void> delete(@PathVariable long id){s.deleteQuotation(id);return ResponseEntity.noContent().build();}}
