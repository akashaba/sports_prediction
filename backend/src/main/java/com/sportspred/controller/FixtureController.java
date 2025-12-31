package com.sportspred.controller;

import com.sportspred.dto.request.CreateFixtureRequest;
import com.sportspred.dto.request.UpdateResultRequest;
import com.sportspred.entity.Fixture;
import com.sportspred.service.FixtureService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
public class FixtureController {
    
    private final FixtureService fixtureService;
    
    @PostMapping("/admin/fixtures")
    @PreAuthorize("hasAnyRole('ADMIN', 'SUPER_ADMIN')")
    public ResponseEntity<Fixture> createFixture(@Valid @RequestBody CreateFixtureRequest request) {
        Fixture fixture = fixtureService.createFixture(request);
        return ResponseEntity.ok(fixture);
    }
    
    @GetMapping("/matchdays/{matchdayId}/fixtures")
    public ResponseEntity<List<Fixture>> getFixturesByMatchday(@PathVariable Long matchdayId) {
        List<Fixture> fixtures = fixtureService.getFixturesByMatchday(matchdayId);
        return ResponseEntity.ok(fixtures);
    }
    
    @GetMapping("/fixtures/{id}")
    public ResponseEntity<Fixture> getFixtureById(@PathVariable Long id) {
        Fixture fixture = fixtureService.getFixtureById(id);
        return ResponseEntity.ok(fixture);
    }
    
    @PutMapping("/admin/fixtures/{id}/result")
    @PreAuthorize("hasAnyRole('ADMIN', 'SUPER_ADMIN')")
    public ResponseEntity<Fixture> updateResult(@PathVariable Long id,
                                                 @Valid @RequestBody UpdateResultRequest request) {
        Fixture fixture = fixtureService.updateResult(id, request);
        return ResponseEntity.ok(fixture);
    }
}
