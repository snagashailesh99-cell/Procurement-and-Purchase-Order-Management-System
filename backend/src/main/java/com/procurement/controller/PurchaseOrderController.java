package com.procurement.controller;
import com.procurement.dto.Requests.*; import com.procurement.service.ProcurementService; import com.procurement.service.ListFilters; import jakarta.validation.Valid; import org.springframework.http.*; import org.springframework.web.bind.annotation.*; import java.util.*;
@RestController @RequestMapping("/api/purchase-orders")
public class PurchaseOrderController {private final ProcurementService s; public PurchaseOrderController(ProcurementService s){this.s=s;}
 @GetMapping public List<Map<String,Object>> all(@RequestParam(required=false) String q,@RequestParam(required=false) String status,@RequestParam(required=false) String sort,@RequestParam(defaultValue="asc") String direction){return ListFilters.apply(s.orders(),q,status,sort,direction,"poNumber","remarks");} @GetMapping("/{id}") public Map<String,Object> one(@PathVariable long id){return s.order(id);}
 @PostMapping public ResponseEntity<?> create(@Valid @RequestBody PurchaseOrderInput d){return ResponseEntity.status(201).body(s.createOrder(d));}
 @PutMapping("/{id}") public Map<String,Object> update(@PathVariable long id,@Valid @RequestBody PurchaseOrderInput d){return s.updateOrder(id,d);}
 @PatchMapping("/{id}/status") public Map<String,Object> status(@PathVariable long id,@Valid @RequestBody StatusInput d){return s.orderStatus(id,d.status());}
 @DeleteMapping("/{id}") public ResponseEntity<Void> delete(@PathVariable long id){s.deleteOrder(id);return ResponseEntity.noContent().build();}}
