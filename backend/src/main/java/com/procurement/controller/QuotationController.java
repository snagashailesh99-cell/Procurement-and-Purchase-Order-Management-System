package com.procurement.controller;
import com.procurement.dto.Requests.*; import com.procurement.service.ProcurementService; import com.procurement.service.ListFilters; import jakarta.validation.Valid; import org.springframework.http.*; import org.springframework.web.bind.annotation.*; import java.util.*;
@RestController @RequestMapping("/api/quotations")
public class QuotationController {private final ProcurementService s; public QuotationController(ProcurementService s){this.s=s;}
 @GetMapping public List<Map<String,Object>> all(@RequestParam(required=false) String q,@RequestParam(required=false) String status,@RequestParam(required=false) String sort,@RequestParam(defaultValue="asc") String direction){return ListFilters.apply(s.quotations(),q,status,sort,direction,"quotationNumber","supplierName","remarks");} @GetMapping("/{id}") public Map<String,Object> one(@PathVariable long id){return s.quotation(id);}
 @GetMapping("/by-requisition/{requisitionId}") public List<Map<String,Object>> forRequisition(@PathVariable long requisitionId){return s.quotationsFor(requisitionId);}
 @GetMapping("/compare/{requisitionId}") public List<Map<String,Object>> compare(@PathVariable long requisitionId){return s.compare(requisitionId);}
 @PostMapping public ResponseEntity<?> create(@Valid @RequestBody QuotationInput d){return ResponseEntity.status(201).body(s.createQuotation(d));}
 @PutMapping("/{id}") public Map<String,Object> update(@PathVariable long id,@Valid @RequestBody QuotationInput d){return s.updateQuotation(id,d);}
 @PatchMapping("/{id}/decision") public Map<String,Object> decide(@PathVariable long id,@RequestParam String action){return s.decideQuotation(id,action);}
 @DeleteMapping("/{id}") public ResponseEntity<Void> delete(@PathVariable long id){s.deleteQuotation(id);return ResponseEntity.noContent().build();}}
