package com.sportspred.controller;

import com.sportspred.dto.request.CreateMatchdayRequest;
import com.sportspred.entity.Matchday;
import com.sportspred.service.MatchdayService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
public class MatchdayController {
    
    private final MatchdayService matchdayService;
    
    @PostMapping("/admin/matchdays")
    @PreAuthorize("hasAnyRole('ADMIN', 'SUPER_ADMIN')")
    public ResponseEntity<Matchday> createMatchday(@Valid @RequestBody CreateMatchdayRequest request) {
        Matchday matchday = matchdayService.createMatchday(request);
        return ResponseEntity.ok(matchday);
    }
    
    @GetMapping("/divisions/{divisionId}/matchdays")
    public ResponseEntity<List<Matchday>> getMatchdaysByDivision(@PathVariable Long divisionId) {
        List<Matchday> matchdays = matchdayService.getMatchdaysByDivision(divisionId);
        return ResponseEntity.ok(matchdays);
    }
    
    @GetMapping("/matchdays/{id}")
    public ResponseEntity<Matchday> getMatchdayById(@PathVariable Long id) {
        Matchday matchday = matchdayService.getMatchdayById(id);
        return ResponseEntity.ok(matchday);
    }
    
    @PutMapping("/admin/matchdays/{id}/status")
    @PreAuthorize("hasAnyRole('ADMIN', 'SUPER_ADMIN')")
    public ResponseEntity<Matchday> updateMatchdayStatus(@PathVariable Long id,
                                                          @RequestParam Matchday.Status status) {
        Matchday matchday = matchdayService.updateMatchdayStatus(id, status);
        return ResponseEntity.ok(matchday);
    }
}
