package com.procurement.controller;
import com.procurement.dto.Requests.*;
import com.procurement.dto.Responses.PurchaseOrderResponse; import com.procurement.service.ProcurementService; import com.procurement.service.ListFilters; import jakarta.validation.Valid; import org.springframework.http.*; import org.springframework.web.bind.annotation.*; import java.util.*;
@RestController @RequestMapping("/api/purchase-orders")
public class PurchaseOrderController {private final ProcurementService s; public PurchaseOrderController(ProcurementService s){this.s=s;}
 @GetMapping public List<PurchaseOrderResponse> all(@RequestParam(required=false) String q,@RequestParam(required=false) String status,@RequestParam(required=false) String sort,@RequestParam(defaultValue="asc") String direction){return ListFilters.apply(s.orders(),q,status,sort,direction,PurchaseOrderResponse.class,"poNumber","remarks");} @GetMapping("/{id}") public PurchaseOrderResponse one(@PathVariable long id){return s.order(id);}
 @GetMapping("/deliveries/upcoming")
 public List<PurchaseOrderResponse> upcomingDeliveries() {
     return s.deliveries(true);
 }
 @GetMapping("/deliveries/delayed")
 public List<PurchaseOrderResponse> delayedDeliveries() {
     return s.deliveries(false);
 }
 @PostMapping public ResponseEntity<PurchaseOrderResponse> create(@Valid @RequestBody PurchaseOrderInput d){return ResponseEntity.status(201).body(s.createOrder(d));}
 @PutMapping("/{id}") public PurchaseOrderResponse update(@PathVariable long id,@Valid @RequestBody PurchaseOrderInput d){return s.updateOrder(id,d);}
 @PatchMapping("/{id}/status") public PurchaseOrderResponse status(@PathVariable long id,@Valid @RequestBody StatusInput d){return s.orderStatus(id,d.status());}
 @DeleteMapping("/{id}") public ResponseEntity<Void> delete(@PathVariable long id){s.deleteOrder(id);return ResponseEntity.noContent().build();}}
