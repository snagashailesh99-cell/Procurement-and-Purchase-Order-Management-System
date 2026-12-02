package com.procurement.controller;
import com.procurement.dto.Requests.*; import com.procurement.service.ProcurementService; import com.procurement.service.ListFilters; import jakarta.validation.Valid; import org.springframework.http.*; import org.springframework.web.bind.annotation.*; import java.util.*;
@RestController @RequestMapping("/api/requisitions")
public class RequisitionController {private final ProcurementService s; public RequisitionController(ProcurementService s){this.s=s;}
 @GetMapping public List<Map<String,Object>> all(@RequestParam(required=false) String q,@RequestParam(required=false) String status,@RequestParam(required=false) String sort,@RequestParam(defaultValue="asc") String direction){return ListFilters.apply(s.requisitions(),q,status,sort,direction,"requestNumber","department","requestedBy","productName");} @GetMapping("/{id}") public Map<String,Object> one(@PathVariable long id){return s.requisition(id);}
 @PostMapping public ResponseEntity<?> create(@Valid @RequestBody RequisitionInput d){return ResponseEntity.status(201).body(s.createRequisition(d));}
 @PutMapping("/{id}") public Map<String,Object> update(@PathVariable long id,@Valid @RequestBody RequisitionInput d){return s.updateRequisition(id,d);}
 @PatchMapping("/{id}/status") public Map<String,Object> status(@PathVariable long id,@Valid @RequestBody StatusInput d){return s.requisitionStatus(id,d.status());}
 @DeleteMapping("/{id}") public ResponseEntity<Void> delete(@PathVariable long id){s.deleteRequisition(id);return ResponseEntity.noContent().build();}}
