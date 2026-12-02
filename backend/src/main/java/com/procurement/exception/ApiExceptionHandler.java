package com.procurement.exception;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.*;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.context.request.WebRequest;
import org.springframework.web.servlet.mvc.method.annotation.ResponseEntityExceptionHandler;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import java.time.Instant;
import java.util.*;
@RestControllerAdvice
public class ApiExceptionHandler extends ResponseEntityExceptionHandler {
 private static final Logger logger = LoggerFactory.getLogger(ApiExceptionHandler.class);
 @ExceptionHandler(ApiException.class) ResponseEntity<?> api(ApiException e){return ResponseEntity.status(e.getStatus()).body(body(e.getStatus(),e.getMessage()));}
 @Override
 protected ResponseEntity<Object> handleMethodArgumentNotValid(
         MethodArgumentNotValidException exception, HttpHeaders headers, HttpStatusCode status, WebRequest request) {
     Map<String, String> errors = new LinkedHashMap<>();
     exception.getBindingResult().getFieldErrors().forEach(error -> errors.put(error.getField(), error.getDefaultMessage()));
     return new ResponseEntity<>(Map.of("timestamp", Instant.now(), "status", 400, "error", "Validation failed",
             "message", "One or more fields are invalid", "fieldErrors", errors), headers, status);
 }

 @Override
 protected ResponseEntity<Object> handleExceptionInternal(
         Exception exception, Object original, HttpHeaders headers, HttpStatusCode status, WebRequest request) {
     HttpStatus standard = HttpStatus.resolve(status.value());
     String reason = standard == null ? "Request failed" : standard.getReasonPhrase();
     return super.handleExceptionInternal(exception, Map.of("timestamp", Instant.now(), "status", status.value(),
             "error", reason, "message", reason), headers, status, request);
 }
 @ExceptionHandler(DataIntegrityViolationException.class) ResponseEntity<?> integrity(DataIntegrityViolationException e){return ResponseEntity.status(409).body(body(HttpStatus.CONFLICT,"The record conflicts with an existing identifier or referenced record"));}
 @ExceptionHandler({IllegalArgumentException.class}) ResponseEntity<?> argument(IllegalArgumentException e){return ResponseEntity.badRequest().body(body(HttpStatus.BAD_REQUEST,e.getMessage()));}
 @ExceptionHandler(Exception.class)
 ResponseEntity<?> unexpected(Exception exception) {
     logger.error("Unexpected failure while handling an API request", exception);
     return ResponseEntity.internalServerError().body(body(HttpStatus.INTERNAL_SERVER_ERROR, "An unexpected error occurred"));
 }
 private Map<String,Object> body(HttpStatus s,String m){return Map.of("timestamp",Instant.now(),"status",s.value(),"error",s.getReasonPhrase(),"message",m);}
}
