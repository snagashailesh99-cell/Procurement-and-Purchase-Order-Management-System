package com.procurement.service;

import java.util.*;
import java.util.stream.Collectors;

public final class ListFilters {
 private ListFilters(){}
 public static List<Map<String,Object>> apply(List<Map<String,Object>> rows,String q,String status,String sort,String direction,String... searchable){
  var stream=rows.stream();
  if(q!=null&&!q.isBlank()){String needle=q.toLowerCase(Locale.ROOT);stream=stream.filter(row->Arrays.stream(searchable).map(row::get).filter(Objects::nonNull).anyMatch(v->v.toString().toLowerCase(Locale.ROOT).contains(needle)));}
  if(status!=null&&!status.isBlank()){String expected=status.toUpperCase(Locale.ROOT);stream=stream.filter(row->{Object value=row.get("status");if(value==null&&row.containsKey("active"))value=Boolean.TRUE.equals(row.get("active"))?"ACTIVE":"INACTIVE";return value!=null&&value.toString().equalsIgnoreCase(expected);});}
  List<Map<String,Object>> result=stream.collect(Collectors.toCollection(ArrayList::new));
  if(sort!=null&&!sort.isBlank()){if(result.stream().noneMatch(r->r.containsKey(sort)))throw new IllegalArgumentException("Unsupported sort field: "+sort);Comparator<Map<String,Object>> c=Comparator.comparing(r->Objects.toString(r.get(sort),""),String.CASE_INSENSITIVE_ORDER);if("desc".equalsIgnoreCase(direction))c=c.reversed();else if(!"asc".equalsIgnoreCase(direction))throw new IllegalArgumentException("direction must be asc or desc");result.sort(c);}
  return result;
 }
}
