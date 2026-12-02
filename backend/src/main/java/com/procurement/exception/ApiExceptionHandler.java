package com.procurement.exception;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.*;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.*;
import java.time.Instant;
import java.util.*;
@RestControllerAdvice
public class ApiExceptionHandler {
 @ExceptionHandler(ApiException.class) ResponseEntity<?> api(ApiException e){return ResponseEntity.status(e.getStatus()).body(body(e.getStatus(),e.getMessage()));}
 @ExceptionHandler(MethodArgumentNotValidException.class) ResponseEntity<?> validation(MethodArgumentNotValidException e){Map<String,String> errors=new LinkedHashMap<>();e.getBindingResult().getFieldErrors().forEach(x->errors.put(x.getField(),x.getDefaultMessage()));return ResponseEntity.badRequest().body(Map.of("timestamp",Instant.now(),"status",400,"error","Validation failed","message","One or more fields are invalid","fieldErrors",errors));}
 @ExceptionHandler(DataIntegrityViolationException.class) ResponseEntity<?> integrity(DataIntegrityViolationException e){return ResponseEntity.status(409).body(body(HttpStatus.CONFLICT,"The record conflicts with an existing identifier or referenced record"));}
 @ExceptionHandler({IllegalArgumentException.class}) ResponseEntity<?> argument(IllegalArgumentException e){return ResponseEntity.badRequest().body(body(HttpStatus.BAD_REQUEST,e.getMessage()));}
 private Map<String,Object> body(HttpStatus s,String m){return Map.of("timestamp",Instant.now(),"status",s.value(),"error",s.getReasonPhrase(),"message",m);}
}
