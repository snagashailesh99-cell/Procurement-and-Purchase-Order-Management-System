package com.procurement.dto;

import com.procurement.dto.Requests.RequisitionInput;
import com.procurement.dto.Requests.SupplierInput;
import jakarta.validation.Validation;
import jakarta.validation.Validator;
import org.junit.jupiter.api.Test;
import java.math.BigDecimal;
import java.time.LocalDate;
import static org.junit.jupiter.api.Assertions.*;

class RequestValidationTest {
 private final Validator validator=Validation.buildDefaultValidatorFactory().getValidator();
 @Test void requisitionRequiresPositiveQuantityAndRequiredFields(){
  var input=new RequisitionInput("R-1",LocalDate.now(),"IT","A User",LocalDate.now(),1L,0,new BigDecimal("10.00"),null);
  var violations=validator.validate(input);
  assertTrue(violations.stream().anyMatch(v->v.getPropertyPath().toString().equals("quantity")));
 }
 @Test void supplierEmailMustBeValid(){
  var input=new SupplierInput("S-1","Acme","A User","invalid","555","address","city");
  assertTrue(validator.validate(input).stream().anyMatch(v->v.getPropertyPath().toString().equals("email")));
 }
}
