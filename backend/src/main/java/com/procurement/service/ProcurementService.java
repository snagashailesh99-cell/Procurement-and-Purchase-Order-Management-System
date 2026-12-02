package com.procurement.service;

import com.procurement.dto.Requests.*;
import com.procurement.dto.Responses.*;
import com.procurement.entity.*;
import com.procurement.exception.ApiException;
import com.procurement.repository.*;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.time.LocalDate;
import java.util.*;

@Service
@Transactional
public class ProcurementService {
 private final SupplierRepository suppliers; private final ProductRepository products; private final PurchaseRequisitionRepository requisitions; private final QuotationRepository quotations; private final PurchaseOrderRepository orders;
 public ProcurementService(SupplierRepository s,ProductRepository p,PurchaseRequisitionRepository r,QuotationRepository q,PurchaseOrderRepository o){suppliers=s;products=p;requisitions=r;quotations=q;orders=o;}
 private <T> T get(Optional<T> value,String name){return value.orElseThrow(()->ApiException.notFound(name));}
 private Map<String,Object> map(Object... pairs){Map<String,Object> m=new LinkedHashMap<>();for(int i=0;i<pairs.length;i+=2)m.put((String)pairs[i],pairs[i+1]);return m;}
 private SupplierResponse view(Supplier x) {
    return new SupplierResponse(
            x.getId(), x.getSupplierCode(), x.getCompanyName(),
            x.getContactPerson(), x.getEmail(), x.getPhone(),
            x.getAddress(), x.getCity(), x.getStatus(),
            x.getCreatedAt(), x.getUpdatedAt());
 }
 private ProductResponse view(Product x) {
    return new ProductResponse(
            x.getId(), x.getSku(), x.getProductName(),
            x.getDescription(), x.getUnit(), x.getStandardPrice(),
            x.isActive(), x.getCreatedAt(), x.getUpdatedAt());
 }
 private RequisitionResponse view(PurchaseRequisition x) {
    return new RequisitionResponse(
            x.getId(), x.getRequestNumber(), x.getRequestDate(),
            x.getDepartment(), x.getRequestedBy(), x.getRequiredDate(),
            x.getProduct().getId(), x.getProduct().getProductName(), x.getQuantity(),
            x.getEstimatedPrice(), x.getStatus(), x.getRemarks(),
            x.getCreatedAt(), x.getUpdatedAt());
 }
 private QuotationResponse view(Quotation x) {
    return new QuotationResponse(
            x.getId(), x.getQuotationNumber(), x.getRequisition().getId(),
            x.getSupplier().getId(), x.getSupplier().getCompanyName(), x.getQuotationDate(),
            x.getValidityDate(), x.getQuotedAmount(), x.getDeliveryDays(),
            x.getStatus(), x.getRemarks());
 }
 private PurchaseOrderResponse view(PurchaseOrder x) {
    return new PurchaseOrderResponse(
            x.getId(), x.getPoNumber(), x.getSupplier().getId(),
            x.getRequisition().getId(), x.getQuotation().getId(), x.getOrderDate(),
            x.getExpectedDeliveryDate(), x.getTotalAmount(), x.getStatus(),
            x.getRemarks());
 }
 private <E extends Enum<E>> E status(String s,Class<E> type){try{return Enum.valueOf(type,s.toUpperCase(Locale.ROOT));}catch(Exception e){throw ApiException.bad("Invalid status value: "+s);}}

 public List<SupplierResponse> suppliers(){return suppliers.findAll(Sort.by("companyName").ascending()).stream().map(this::view).toList();}
 public SupplierResponse supplier(long id){return view(get(suppliers.findById(id),"Supplier"));}
 public SupplierResponse createSupplier(SupplierInput d){if(suppliers.existsBySupplierCodeIgnoreCase(d.supplierCode()))throw ApiException.conflict("Supplier code already exists");if(suppliers.existsByEmailIgnoreCase(d.email()))throw ApiException.conflict("Supplier email already exists");Supplier x=new Supplier();fill(x,d);return view(suppliers.save(x));}
 public SupplierResponse updateSupplier(long id,SupplierInput d){Supplier x=get(suppliers.findById(id),"Supplier");if(!x.getSupplierCode().equalsIgnoreCase(d.supplierCode())&&suppliers.existsBySupplierCodeIgnoreCase(d.supplierCode()))throw ApiException.conflict("Supplier code already exists");if(!x.getEmail().equalsIgnoreCase(d.email())&&suppliers.existsByEmailIgnoreCase(d.email()))throw ApiException.conflict("Supplier email already exists");fill(x,d);return view(x);}
 private void fill(Supplier x,SupplierInput d){x.setSupplierCode(d.supplierCode());x.setCompanyName(d.companyName());x.setContactPerson(d.contactPerson());x.setEmail(d.email());x.setPhone(d.phone());x.setAddress(d.address());x.setCity(d.city());}
 public void deleteSupplier(long id){Supplier x=get(suppliers.findById(id),"Supplier");try{suppliers.delete(x);suppliers.flush();}catch(Exception e){throw ApiException.conflict("Supplier is referenced by a quotation or purchase order; deactivate it instead");}}
 public SupplierResponse supplierStatus(long id,String s){Supplier x=get(suppliers.findById(id),"Supplier");x.setStatus(status(s,Supplier.Status.class));return view(x);}

 public List<ProductResponse> products(){return products.findAll(Sort.by("productName").ascending()).stream().map(this::view).toList();}
 public ProductResponse product(long id){return view(get(products.findById(id),"Product"));}
 public ProductResponse createProduct(ProductInput d){if(products.existsBySkuIgnoreCase(d.sku()))throw ApiException.conflict("SKU already exists");Product x=new Product();fill(x,d);return view(products.save(x));}
 public ProductResponse updateProduct(long id,ProductInput d){Product x=get(products.findById(id),"Product");if(!x.getSku().equalsIgnoreCase(d.sku())&&products.existsBySkuIgnoreCase(d.sku()))throw ApiException.conflict("SKU already exists");fill(x,d);return view(x);}
 private void fill(Product x,ProductInput d){x.setSku(d.sku());x.setProductName(d.productName());x.setDescription(d.description());x.setUnit(d.unit());x.setStandardPrice(d.standardPrice());x.setActive(d.active());}
 public void deleteProduct(long id){Product x=get(products.findById(id),"Product");products.delete(x);try{products.flush();}catch(Exception e){throw ApiException.conflict("Product is referenced by a requisition; mark it inactive instead");}}

 public List<RequisitionResponse> requisitions(){return requisitions.findAll(Sort.by(Sort.Direction.DESC,"requestDate")).stream().map(this::view).toList();}
 public RequisitionResponse requisition(long id){return view(get(requisitions.findById(id),"Requisition"));}
 public RequisitionResponse createRequisition(RequisitionInput d){if(requisitions.existsByRequestNumberIgnoreCase(d.requestNumber()))throw ApiException.conflict("Request number already exists");validateDates(d.requestDate(),d.requiredDate());Product p=get(products.findById(d.productId()),"Product");if(!p.isActive())throw ApiException.bad("Inactive product cannot be requisitioned");PurchaseRequisition x=new PurchaseRequisition();fill(x,d,p);return view(requisitions.save(x));}
 public RequisitionResponse updateRequisition(long id,RequisitionInput d){PurchaseRequisition x=get(requisitions.findById(id),"Requisition");if(x.getStatus()!=PurchaseRequisition.Status.DRAFT)throw ApiException.conflict("Only draft requisitions can be edited");if(!x.getRequestNumber().equalsIgnoreCase(d.requestNumber())&&requisitions.existsByRequestNumberIgnoreCase(d.requestNumber()))throw ApiException.conflict("Request number already exists");validateDates(d.requestDate(),d.requiredDate());Product p=get(products.findById(d.productId()),"Product");if(!p.isActive())throw ApiException.bad("Inactive product cannot be requisitioned");fill(x,d,p);return view(x);}
 private void validateDates(LocalDate request,LocalDate required){if(required.isBefore(request))throw ApiException.bad("requiredDate must be on or after requestDate");}
 private void fill(PurchaseRequisition x,RequisitionInput d,Product p){x.setRequestNumber(d.requestNumber());x.setRequestDate(d.requestDate());x.setDepartment(d.department());x.setRequestedBy(d.requestedBy());x.setRequiredDate(d.requiredDate());x.setProduct(p);x.setQuantity(d.quantity());x.setEstimatedPrice(d.estimatedPrice());x.setRemarks(d.remarks());}
 public RequisitionResponse requisitionStatus(long id,String s){PurchaseRequisition x=get(requisitions.findById(id),"Requisition");PurchaseRequisition.Status to=status(s,PurchaseRequisition.Status.class),from=x.getStatus();boolean ok=switch(from){case DRAFT->to==PurchaseRequisition.Status.SUBMITTED||to==PurchaseRequisition.Status.CANCELLED;case SUBMITTED->to==PurchaseRequisition.Status.APPROVED||to==PurchaseRequisition.Status.REJECTED||to==PurchaseRequisition.Status.CANCELLED;case APPROVED->to==PurchaseRequisition.Status.CANCELLED;default->false;};if(!ok)throw ApiException.conflict("Invalid requisition transition: "+from+" to "+to);if(to==PurchaseRequisition.Status.CANCELLED&&!quotations.findByRequisitionId(id).isEmpty())throw ApiException.conflict("Requisition with quotations cannot be cancelled");x.setStatus(to);return view(x);}
 public void deleteRequisition(long id){PurchaseRequisition x=get(requisitions.findById(id),"Requisition");if(x.getStatus()!=PurchaseRequisition.Status.DRAFT)throw ApiException.conflict("Only draft requisitions can be deleted");requisitions.delete(x);}

 public List<QuotationResponse> quotations(){return quotations.findAll(Sort.by(Sort.Direction.DESC,"quotationDate")).stream().map(this::view).toList();}
 public List<QuotationResponse> quotationsFor(long rid){get(requisitions.findById(rid),"Requisition");return quotations.findByRequisitionId(rid).stream().map(this::view).toList();}
 @Transactional(readOnly = true)
 public List<QuotationResponse> quotationsForSupplier(long supplierId) {
    get(suppliers.findById(supplierId), "Supplier");
    return quotations.findBySupplierIdOrderByQuotationDateDescIdDesc(supplierId).stream().map(this::view).toList();
 }
 public QuotationResponse quotation(long id){return view(get(quotations.findById(id),"Quotation"));}
 public QuotationResponse createQuotation(QuotationInput d){if(quotations.existsByQuotationNumberIgnoreCase(d.quotationNumber()))throw ApiException.conflict("Quotation number already exists");PurchaseRequisition r=get(requisitions.findById(d.requisitionId()),"Requisition");if(r.getStatus()!=PurchaseRequisition.Status.APPROVED)throw ApiException.conflict("Quotation requires an approved requisition");Supplier s=get(suppliers.findById(d.supplierId()),"Supplier");if(s.getStatus()!=Supplier.Status.ACTIVE)throw ApiException.bad("Inactive supplier cannot submit a quotation");validateQuoteDates(d.quotationDate(),d.validityDate());Quotation q=new Quotation();fill(q,d,r,s);return view(quotations.save(q));}
 public QuotationResponse updateQuotation(long id,QuotationInput d){Quotation q=get(quotations.findById(id),"Quotation");if(q.getStatus()!=Quotation.Status.PENDING)throw ApiException.conflict("Only pending quotations can be edited");if(!q.getQuotationNumber().equalsIgnoreCase(d.quotationNumber())&&quotations.existsByQuotationNumberIgnoreCase(d.quotationNumber()))throw ApiException.conflict("Quotation number already exists");PurchaseRequisition r=get(requisitions.findById(d.requisitionId()),"Requisition");Supplier s=get(suppliers.findById(d.supplierId()),"Supplier");if(r.getStatus()!=PurchaseRequisition.Status.APPROVED||s.getStatus()!=Supplier.Status.ACTIVE)throw ApiException.bad("Quotation requires an approved requisition and active supplier");validateQuoteDates(d.quotationDate(),d.validityDate());fill(q,d,r,s);return view(q);}
 private void validateQuoteDates(LocalDate a,LocalDate b){if(b.isBefore(a))throw ApiException.bad("validityDate must be on or after quotationDate");}
 private void fill(Quotation q,QuotationInput d,PurchaseRequisition r,Supplier s){q.setQuotationNumber(d.quotationNumber());q.setRequisition(r);q.setSupplier(s);q.setQuotationDate(d.quotationDate());q.setValidityDate(d.validityDate());q.setQuotedAmount(d.quotedAmount());q.setDeliveryDays(d.deliveryDays());q.setRemarks(d.remarks());}
 public QuotationResponse decideQuotation(long id, String decision) {
    boolean accept = decision.equalsIgnoreCase("accept");
    if (!accept && !decision.equalsIgnoreCase("reject")) {
        throw ApiException.bad("Decision must be accept or reject");
    }
    long requisitionId = get(quotations.findRequisitionId(id), "Quotation");
    List<Quotation> candidates = quotations.lockByRequisitionId(requisitionId);
    Quotation chosen = get(candidates.stream().filter(q -> q.getId().equals(id)).findFirst(), "Quotation");
    if (chosen.getStatus() != Quotation.Status.PENDING) {
        throw ApiException.conflict("Only pending quotations can be decided");
    }
    if (!accept) {
        chosen.setStatus(Quotation.Status.REJECTED);
        return view(chosen);
    }
    if (chosen.getValidityDate().isBefore(LocalDate.now())) {
        throw ApiException.conflict("Only a valid pending quotation can be accepted");
    }
    if (chosen.getSupplier().getStatus() != Supplier.Status.ACTIVE
            || chosen.getRequisition().getStatus() != PurchaseRequisition.Status.APPROVED) {
        throw ApiException.conflict("Quotation acceptance requires an active supplier and approved requisition");
    }
    if (orders.existsByRequisitionId(requisitionId)) {
        throw ApiException.conflict("A purchase order already exists for this requisition");
    }
    if (candidates.stream().anyMatch(q -> q.getStatus() == Quotation.Status.ACCEPTED)) {
        throw ApiException.conflict("A quotation has already been accepted");
    }
    chosen.setStatus(Quotation.Status.ACCEPTED);
    candidates.stream()
            .filter(q -> q.getStatus() == Quotation.Status.PENDING)
            .forEach(q -> q.setStatus(Quotation.Status.REJECTED));
    return view(chosen);
 }
 public List<QuotationResponse> compare(long requisitionId) {
    get(requisitions.findById(requisitionId), "Requisition");
    return quotations.findByRequisitionId(requisitionId).stream()
            .sorted(Comparator.comparing(Quotation::getQuotedAmount)
                    .thenComparing(Quotation::getDeliveryDays).thenComparing(Quotation::getId))
            .map(this::view)
            .toList();
 }
 public void deleteQuotation(long id){Quotation q=get(quotations.findById(id),"Quotation");if(q.getStatus()!=Quotation.Status.PENDING)throw ApiException.conflict("Only pending quotations can be deleted");quotations.delete(q);}

 public List<PurchaseOrderResponse> orders(){return orders.findAll(Sort.by(Sort.Direction.DESC,"orderDate")).stream().map(this::view).toList();}
 private static final List<PurchaseOrder.Status> CLOSED_ORDERS =
         List.of(PurchaseOrder.Status.RECEIVED, PurchaseOrder.Status.CANCELLED);

 @Transactional(readOnly = true)
 public List<PurchaseOrderResponse> deliveries(boolean upcoming) {
    LocalDate today = LocalDate.now();
    return (upcoming ? upcomingDeliveries(today) : delayedDeliveries(today)).stream().map(this::view).toList();
 }

 private List<PurchaseOrder> upcomingDeliveries(LocalDate today) {
    return orders.findByExpectedDeliveryDateBetweenAndStatusNotInOrderByExpectedDeliveryDateAscIdAsc(
            today, today.plusDays(30), CLOSED_ORDERS);
 }

 private List<PurchaseOrder> delayedDeliveries(LocalDate today) {
    return orders.findByExpectedDeliveryDateBeforeAndStatusNotInOrderByExpectedDeliveryDateAscIdAsc(today, CLOSED_ORDERS);
 }

 public PurchaseOrderResponse order(long id){return view(get(orders.findById(id),"Purchase order"));}
 public PurchaseOrderResponse createOrder(PurchaseOrderInput d){if(orders.existsByPoNumberIgnoreCase(d.poNumber()))throw ApiException.conflict("PO number already exists");Quotation q=get(quotations.findById(d.quotationId()),"Quotation");if(q.getStatus()!=Quotation.Status.ACCEPTED)throw ApiException.conflict("Purchase order requires an accepted quotation");if(orders.existsByRequisitionId(q.getRequisition().getId()))throw ApiException.conflict("A purchase order already exists for this requisition");LocalDate expected=d.expectedDeliveryDate()==null?d.orderDate().plusDays(q.getDeliveryDays()):d.expectedDeliveryDate();if(expected.isBefore(d.orderDate()))throw ApiException.bad("expectedDeliveryDate must be on or after orderDate");PurchaseOrder po=new PurchaseOrder();po.setPoNumber(d.poNumber());po.setQuotation(q);po.setSupplier(q.getSupplier());po.setRequisition(q.getRequisition());po.setOrderDate(d.orderDate());po.setExpectedDeliveryDate(expected);po.setTotalAmount(q.getQuotedAmount());po.setRemarks(d.remarks());return view(orders.save(po));}
 public PurchaseOrderResponse updateOrder(long id,PurchaseOrderInput d){PurchaseOrder po=get(orders.findById(id),"Purchase order");if(po.getStatus()!=PurchaseOrder.Status.DRAFT)throw ApiException.conflict("Only draft purchase orders can be edited");if(!po.getPoNumber().equalsIgnoreCase(d.poNumber())&&orders.existsByPoNumberIgnoreCase(d.poNumber()))throw ApiException.conflict("PO number already exists");if(!po.getQuotation().getId().equals(d.quotationId()))throw ApiException.bad("The selected quotation cannot change after order generation");LocalDate expected=d.expectedDeliveryDate()==null?d.orderDate().plusDays(po.getQuotation().getDeliveryDays()):d.expectedDeliveryDate();if(expected.isBefore(d.orderDate()))throw ApiException.bad("expectedDeliveryDate must be on or after orderDate");po.setPoNumber(d.poNumber());po.setOrderDate(d.orderDate());po.setExpectedDeliveryDate(expected);po.setRemarks(d.remarks());return view(po);}
 public PurchaseOrderResponse orderStatus(long id,String s){PurchaseOrder po=get(orders.findById(id),"Purchase order");PurchaseOrder.Status to=status(s,PurchaseOrder.Status.class),from=po.getStatus();boolean ok=switch(from){case DRAFT->to==PurchaseOrder.Status.APPROVED||to==PurchaseOrder.Status.CANCELLED;case APPROVED->to==PurchaseOrder.Status.ISSUED||to==PurchaseOrder.Status.CANCELLED;case ISSUED->to==PurchaseOrder.Status.PARTIALLY_RECEIVED||to==PurchaseOrder.Status.RECEIVED||to==PurchaseOrder.Status.CANCELLED;case PARTIALLY_RECEIVED->to==PurchaseOrder.Status.RECEIVED;default->false;};if(!ok)throw ApiException.conflict("Invalid purchase order transition: "+from+" to "+to);po.setStatus(to);return view(po);}
 public void deleteOrder(long id){PurchaseOrder po=get(orders.findById(id),"Purchase order");if(po.getStatus()!=PurchaseOrder.Status.DRAFT)throw ApiException.conflict("Only draft purchase orders can be deleted");orders.delete(po);}

 @Transactional(readOnly = true)
 public Map<String,Object> dashboard() {
    LocalDate today = LocalDate.now();
    Map<PurchaseRequisition.Status, Long> reqStats = new EnumMap<>(PurchaseRequisition.Status.class);
    Map<Quotation.Status, Long> quoteStats = new EnumMap<>(Quotation.Status.class);
    Map<PurchaseOrder.Status, Long> poStats = new EnumMap<>(PurchaseOrder.Status.class);
    for (var status : PurchaseRequisition.Status.values()) {
        reqStats.put(status, requisitions.countByStatus(status));
    }
    for (var status : Quotation.Status.values()) {
        quoteStats.put(status, quotations.countByStatus(status));
    }
    for (var status : PurchaseOrder.Status.values()) {
        poStats.put(status, orders.countByStatus(status));
    }
    // Approved requisitions remain open until they have a purchase order.
    long openRequisitions = reqStats.get(PurchaseRequisition.Status.DRAFT)
            + reqStats.get(PurchaseRequisition.Status.SUBMITTED)
            + requisitions.countApprovedWithoutOrder();
    long openOrders = poStats.entrySet().stream()
            .filter(entry -> !CLOSED_ORDERS.contains(entry.getKey()))
            .mapToLong(Map.Entry::getValue).sum();
    return map(
            "suppliers", map("total", suppliers.count(), "active", suppliers.countByStatus(Supplier.Status.ACTIVE)),
            "products", map("total", products.count(), "active", products.countByActiveTrue()),
            "requisitions", map("total", requisitions.count(), "open", openRequisitions,
                    "byStatus", reqStats, "recent", requisitions.findTop5ByOrderByRequestDateDesc().stream().map(this::view).toList()),
            "quotations", map("total", quotations.count(), "awaitingReview", quoteStats.get(Quotation.Status.PENDING),
                    "accepted", quoteStats.get(Quotation.Status.ACCEPTED), "byStatus", quoteStats),
            "purchaseOrders", map("total", orders.count(), "open", openOrders, "byStatus", poStats,
                    "totalValue", Objects.requireNonNullElse(orders.sumTotalAmount(), java.math.BigDecimal.ZERO),
                    "upcomingDeliveries", upcomingDeliveries(today).size(),
                    "delayedDeliveries", delayedDeliveries(today).size(),
                    "recent", orders.findTop5ByOrderByOrderDateDesc().stream().map(this::view).toList()));
 }
}
