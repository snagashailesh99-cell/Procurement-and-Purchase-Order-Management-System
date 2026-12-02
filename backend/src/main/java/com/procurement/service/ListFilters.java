package com.procurement.service;

import org.springframework.util.ReflectionUtils;

import java.lang.reflect.Method;
import java.lang.reflect.RecordComponent;
import java.util.Arrays;
import java.util.Comparator;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Objects;
import java.util.function.Predicate;
import java.util.stream.Collectors;

public final class ListFilters {
    private ListFilters() {}

    public static <T extends Record> List<T> apply(
            List<T> rows, String query, String status, String sort, String direction,
            Class<T> responseType, String... searchable) {
        Map<String, Method> fields = Arrays.stream(responseType.getRecordComponents())
                .collect(Collectors.toMap(RecordComponent::getName, RecordComponent::getAccessor));
        var stream = rows.stream();
        if (query != null && !query.isBlank()) {
            String needle = query.toLowerCase(Locale.ROOT);
            List<Method> searchFields = Arrays.stream(searchable).map(fields::get).toList();
            stream = stream.filter(row -> searchFields.stream()
                    .map(field -> ReflectionUtils.invokeMethod(field, row))
                    .filter(Objects::nonNull)
                    .anyMatch(value -> value.toString().toLowerCase(Locale.ROOT).contains(needle)));
        }
        if (status != null && !status.isBlank()) {
            stream = stream.filter(statusFilter(fields, status));
        }
        if (sort != null && !sort.isBlank()) {
            Method sortField = fields.get(sort);
            if (sortField == null) {
                throw new IllegalArgumentException("Unsupported sort field: " + sort);
            }
            if (!"asc".equalsIgnoreCase(direction) && !"desc".equalsIgnoreCase(direction)) {
                throw new IllegalArgumentException("direction must be asc or desc");
            }
            Comparator<T> order = Comparator.comparing(
                    row -> ReflectionUtils.invokeMethod(sortField, row),
                    Comparator.nullsFirst(ListFilters::compareValues));
            stream = stream.sorted("desc".equalsIgnoreCase(direction) ? order.reversed() : order);
        }
        return stream.toList();
    }

    private static <T extends Record> Predicate<T> statusFilter(Map<String, Method> fields, String status) {
        Method statusField = fields.get("status");
        if (statusField != null) {
            return row -> status.equalsIgnoreCase(ReflectionUtils.invokeMethod(statusField, row).toString());
        }
        Method activeField = fields.get("active");
        return row -> status.equalsIgnoreCase(
                Boolean.TRUE.equals(ReflectionUtils.invokeMethod(activeField, row)) ? "ACTIVE" : "INACTIVE");
    }

    @SuppressWarnings("unchecked")
    private static int compareValues(Object left, Object right) {
        if (left instanceof String || left instanceof Enum<?>) {
            return left.toString().compareToIgnoreCase(right.toString());
        }
        return ((Comparable<Object>) left).compareTo(right);
    }
}
