package com.sportspred.controller;

import com.sportspred.entity.Division;
import com.sportspred.entity.Sport;
import com.sportspred.repository.DivisionRepository;
import com.sportspred.repository.SportRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
public class DivisionController {
    
    private final DivisionRepository divisionRepository;
    private final SportRepository sportRepository;
    
    @GetMapping("/divisions")
    public ResponseEntity<List<Division>> getAllDivisions() {
        List<Division> divisions = divisionRepository.findAll();
        return ResponseEntity.ok(divisions);
    }
    
    @GetMapping("/divisions/{id}")
    public ResponseEntity<Division> getDivisionById(@PathVariable Long id) {
        Division division = divisionRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Division not found"));
        return ResponseEntity.ok(division);
    }
    
    @GetMapping("/sports")
    public ResponseEntity<List<Sport>> getAllSports() {
        List<Sport> sports = sportRepository.findAll();
        return ResponseEntity.ok(sports);
    }
    
    @PostMapping("/admin/divisions")
    public ResponseEntity<Division> createDivision(@RequestBody Map<String, Object> request) {
        String name = (String) request.get("name");
        String code = (String) request.get("code");
        Long sportId = Long.valueOf(request.get("sportId").toString());
        
        if (name == null || name.isEmpty()) {
            throw new RuntimeException("Division name is required");
        }
        if (code == null || code.isEmpty()) {
            throw new RuntimeException("Division code is required");
        }
        if (divisionRepository.existsByCode(code)) {
            throw new RuntimeException("Division code already exists");
        }
        
        Sport sport = sportRepository.findById(sportId)
                .orElseThrow(() -> new RuntimeException("Sport not found"));
        
        Division division = new Division();
        division.setName(name);
        division.setCode(code.toUpperCase());
        division.setSport(sport);
        
        Division savedDivision = divisionRepository.save(division);
        return ResponseEntity.ok(savedDivision);
    }
    
    @PutMapping("/admin/divisions/{id}")
    public ResponseEntity<Division> updateDivision(@PathVariable Long id, @RequestBody Map<String, Object> request) {
        Division division = divisionRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Division not found"));
        
        if (request.containsKey("name")) {
            division.setName((String) request.get("name"));
        }
        if (request.containsKey("code")) {
            String newCode = (String) request.get("code");
            if (!division.getCode().equals(newCode) && divisionRepository.existsByCode(newCode)) {
                throw new RuntimeException("Division code already exists");
            }
            division.setCode(newCode.toUpperCase());
        }
        
        Division savedDivision = divisionRepository.save(division);
        return ResponseEntity.ok(savedDivision);
    }
    
    @DeleteMapping("/admin/divisions/{id}")
    public ResponseEntity<Void> deleteDivision(@PathVariable Long id) {
        Division division = divisionRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Division not found"));
        
        divisionRepository.delete(division);
        return ResponseEntity.noContent().build();
    }
}
