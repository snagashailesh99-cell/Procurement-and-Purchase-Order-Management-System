package com.procurement.controller;
import com.procurement.service.ProcurementService; import org.springframework.web.bind.annotation.*; import java.util.Map;
@RestController @RequestMapping("/api/dashboard") public class DashboardController {private final ProcurementService s; public DashboardController(ProcurementService s){this.s=s;} @GetMapping("/summary") public Map<String,Object> summary(){return s.dashboard();}}
