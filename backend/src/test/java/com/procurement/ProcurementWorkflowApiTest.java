package com.procurement;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.web.client.TestRestTemplate;
import org.springframework.core.ParameterizedTypeReference;
import org.springframework.http.*;
import org.springframework.test.context.ActiveProfiles;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.*;
import static org.assertj.core.api.Assertions.assertThat;

@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT)
@ActiveProfiles("test")
class ProcurementWorkflowApiTest {
    @Autowired TestRestTemplate http;
    private final String prefix = "/api";

    @Test
    void crudValidationAndCompleteProcurementWorkflow() {
        String token = UUID.randomUUID().toString().substring(0, 8).toUpperCase(Locale.ROOT);

        Map<String,Object> supplierBody = Map.of(
                "supplierCode", "IT-SUP-" + token, "companyName", "Integration Supplier",
                "contactPerson", "Test Runner", "email", "it-" + token.toLowerCase(Locale.ROOT) + "@example.test",
                "phone", "555-0200", "address", "Integration test", "city", "Bengaluru");
        ResponseEntity<Map> supplierCreated = http.postForEntity(prefix + "/suppliers", supplierBody, Map.class);
        assertThat(supplierCreated.getStatusCode()).isEqualTo(HttpStatus.CREATED);
        long supplierId = number(supplierCreated.getBody(), "id");
        assertThat(http.getForEntity(prefix + "/suppliers/" + supplierId, Map.class).getStatusCode()).isEqualTo(HttpStatus.OK);

        Map<String,Object> duplicateSupplier = new HashMap<>(supplierBody);
        duplicateSupplier.put("email", "duplicate-" + token.toLowerCase(Locale.ROOT) + "@example.test");
        assertThat(http.postForEntity(prefix + "/suppliers", duplicateSupplier, Map.class).getStatusCode()).isEqualTo(HttpStatus.CONFLICT);

        Map<String,Object> productBody = Map.of("sku", "IT-SKU-" + token, "productName", "Integration Product",
                "description", "Workflow test", "unit", "UNIT", "standardPrice", new BigDecimal("0.01"), "active", true);
        ResponseEntity<Map> productCreated = http.postForEntity(prefix + "/products", productBody, Map.class);
        assertThat(productCreated.getStatusCode()).isEqualTo(HttpStatus.CREATED);
        long productId = number(productCreated.getBody(), "id");
        assertThat(http.getForEntity(prefix + "/products/" + productId, Map.class).getStatusCode()).isEqualTo(HttpStatus.OK);

        Map<String,Object> negativePrice = new HashMap<>(productBody);
        negativePrice.put("sku", "IT-NEG-" + token);
        negativePrice.put("standardPrice", new BigDecimal("-1.00"));
        assertThat(http.postForEntity(prefix + "/products", negativePrice, Map.class).getStatusCode()).isEqualTo(HttpStatus.BAD_REQUEST);

        String today = LocalDate.now().toString();
        Map<String,Object> invalidReference = requisition("IT-BAD-" + token, today, today, 999999L, "1.00");
        assertThat(http.postForEntity(prefix + "/requisitions", invalidReference, Map.class).getStatusCode()).isEqualTo(HttpStatus.NOT_FOUND);

        String requiredDate = LocalDate.now().plusDays(10).toString();
        ResponseEntity<Map> requisitionCreated = http.postForEntity(prefix + "/requisitions",
                requisition("IT-REQ-" + token, today, requiredDate, productId, "0.01"), Map.class);
        assertThat(requisitionCreated.getStatusCode()).isEqualTo(HttpStatus.CREATED);
        long requisitionId = number(requisitionCreated.getBody(), "id");
        assertThat(status(prefix + "/requisitions/" + requisitionId + "/status", "SUBMITTED").getStatusCode()).isEqualTo(HttpStatus.OK);
        assertThat(status(prefix + "/requisitions/" + requisitionId + "/status", "APPROVED").getStatusCode()).isEqualTo(HttpStatus.OK);

        Map<String,Object> quoteBody = Map.of("quotationNumber", "IT-QT-" + token, "requisitionId", requisitionId,
                "supplierId", supplierId, "quotationDate", today, "validityDate", LocalDate.now().plusDays(20).toString(),
                "quotedAmount", new BigDecimal("0.01"), "deliveryDays", 2, "remarks", "Integration test");
        ResponseEntity<Map> quoteCreated = http.postForEntity(prefix + "/quotations", quoteBody, Map.class);
        assertThat(quoteCreated.getStatusCode()).isEqualTo(HttpStatus.CREATED);
        long quoteId = number(quoteCreated.getBody(), "id");
        ResponseEntity<List<Map<String,Object>>> comparison = http.exchange(prefix + "/quotations/compare/" + requisitionId,
                HttpMethod.GET, null, new ParameterizedTypeReference<>() {});
        assertThat(comparison.getBody()).hasSize(1);
        assertThat(http.patchForObject(prefix + "/quotations/" + quoteId + "/decision?action=accept", null, Map.class)
                .get("status")).isEqualTo("ACCEPTED");

        Map<String,Object> orderBody = Map.of("poNumber", "IT-PO-" + token, "quotationId", quoteId,
                "orderDate", today, "expectedDeliveryDate", LocalDate.now().plusDays(2).toString(), "remarks", "Integration test");
        ResponseEntity<Map> orderCreated = http.postForEntity(prefix + "/purchase-orders", orderBody, Map.class);
        assertThat(orderCreated.getStatusCode()).isEqualTo(HttpStatus.CREATED);
        long orderId = number(orderCreated.getBody(), "id");
        assertThat(new BigDecimal(Objects.requireNonNull(orderCreated.getBody()).get("totalAmount").toString()))
                .isEqualByComparingTo("0.01");
        assertThat(status(prefix + "/purchase-orders/" + orderId + "/status", "RECEIVED").getStatusCode()).isEqualTo(HttpStatus.CONFLICT);
        for (String next : List.of("APPROVED", "ISSUED", "PARTIALLY_RECEIVED", "RECEIVED")) {
            assertThat(status(prefix + "/purchase-orders/" + orderId + "/status", next).getStatusCode()).isEqualTo(HttpStatus.OK);
        }

        assertThat(http.getForEntity(prefix + "/requisitions/" + requisitionId, Map.class).getStatusCode()).isEqualTo(HttpStatus.OK);
        assertThat(http.getForEntity(prefix + "/quotations/" + quoteId, Map.class).getStatusCode()).isEqualTo(HttpStatus.OK);
        assertThat(http.getForEntity(prefix + "/purchase-orders/" + orderId, Map.class).getStatusCode()).isEqualTo(HttpStatus.OK);
        assertThat(http.getForEntity(prefix + "/dashboard/summary", Map.class).getStatusCode()).isEqualTo(HttpStatus.OK);

        assertThat(http.exchange(prefix + "/suppliers/" + supplierId, HttpMethod.DELETE, null, Void.class).getStatusCode()).isEqualTo(HttpStatus.CONFLICT);
        assertThat(http.exchange(prefix + "/products/" + productId, HttpMethod.DELETE, null, Void.class).getStatusCode()).isEqualTo(HttpStatus.CONFLICT);
        assertThat(status(prefix + "/suppliers/" + supplierId + "/status", "INACTIVE").getStatusCode()).isEqualTo(HttpStatus.OK);
        Map<String,Object> deactivatedProduct = new HashMap<>(productBody);
        deactivatedProduct.put("active", false);
        assertThat(http.exchange(prefix + "/products/" + productId, HttpMethod.PUT,
                new HttpEntity<>(deactivatedProduct), Map.class).getStatusCode()).isEqualTo(HttpStatus.OK);
    }

    private Map<String,Object> requisition(String number, String requestDate, String requiredDate, long productId, String price) {
        return Map.of("requestNumber", number, "requestDate", requestDate, "department", "QA",
                "requestedBy", "Integration Test", "requiredDate", requiredDate, "productId", productId,
                "quantity", 1, "estimatedPrice", new BigDecimal(price), "remarks", "Integration test");
    }

    private ResponseEntity<Map> status(String url, String state) {
        return http.exchange(url, HttpMethod.PATCH, new HttpEntity<>(Map.of("status", state)), Map.class);
    }

    private long number(Map<?,?> body, String key) {
        return ((Number) Objects.requireNonNull(body).get(key)).longValue();
    }
}
