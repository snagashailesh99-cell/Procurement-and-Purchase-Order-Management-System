package com.procurement.controller;
import com.procurement.dto.Responses.ProductResponse;
import com.procurement.dto.Requests.ProductInput; import com.procurement.service.ProcurementService; import com.procurement.service.ListFilters; import jakarta.validation.Valid; import org.springframework.http.*; import org.springframework.web.bind.annotation.*; import java.util.*;
@RestController @RequestMapping("/api/products")
public class ProductController {private final ProcurementService s; public ProductController(ProcurementService s){this.s=s;}
 @GetMapping public List<ProductResponse> all(@RequestParam(required=false) String q,@RequestParam(required=false) String status,@RequestParam(required=false) String sort,@RequestParam(defaultValue="asc") String direction){return ListFilters.apply(s.products(),q,status,sort,direction,ProductResponse.class,"sku","productName","description","unit");} @GetMapping("/{id}") public ProductResponse one(@PathVariable long id){return s.product(id);}
 @PostMapping public ResponseEntity<ProductResponse> create(@Valid @RequestBody ProductInput d){return ResponseEntity.status(201).body(s.createProduct(d));}
 @PutMapping("/{id}") public ProductResponse update(@PathVariable long id,@Valid @RequestBody ProductInput d){return s.updateProduct(id,d);}
 @DeleteMapping("/{id}") public ResponseEntity<Void> delete(@PathVariable long id){s.deleteProduct(id);return ResponseEntity.noContent().build();}}
