package com.sportspred.controller;

import com.sportspred.entity.Division;
import com.sportspred.entity.Team;
import com.sportspred.repository.DivisionRepository;
import com.sportspred.repository.TeamRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
public class TeamController {
    
    private final TeamRepository teamRepository;
    private final DivisionRepository divisionRepository;
    
    @GetMapping("/divisions/{divisionId}/teams")
    public ResponseEntity<List<Team>> getTeamsByDivision(@PathVariable Long divisionId) {
        List<Team> teams = teamRepository.findByDivisionId(divisionId);
        return ResponseEntity.ok(teams);
    }
    
    @GetMapping("/teams/{id}")
    public ResponseEntity<Team> getTeamById(@PathVariable Long id) {
        Team team = teamRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Team not found"));
        return ResponseEntity.ok(team);
    }
    
    @PostMapping("/admin/teams")
    public ResponseEntity<Team> createTeam(@RequestBody Map<String, Object> request) {
        String name = (String) request.get("name");
        String code = (String) request.get("code");
        Long divisionId = Long.valueOf(request.get("divisionId").toString());
        
        if (name == null || name.isEmpty()) {
            throw new RuntimeException("Team name is required");
        }
        if (code == null || code.isEmpty()) {
            throw new RuntimeException("Team code is required");
        }
        
        Division division = divisionRepository.findById(divisionId)
                .orElseThrow(() -> new RuntimeException("Division not found"));
        
        // Check if team code already exists in this division
        if (teamRepository.findByCodeAndDivisionId(code, divisionId).isPresent()) {
            throw new RuntimeException("Team code already exists in this division");
        }
        
        Team team = new Team();
        team.setName(name);
        team.setCode(code.toUpperCase());
        team.setDivision(division);
        
        Team savedTeam = teamRepository.save(team);
        return ResponseEntity.ok(savedTeam);
    }
    
    @PutMapping("/admin/teams/{id}")
    public ResponseEntity<Team> updateTeam(@PathVariable Long id, @RequestBody Map<String, Object> request) {
        Team team = teamRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Team not found"));
        
        if (request.containsKey("name")) {
            team.setName((String) request.get("name"));
        }
        if (request.containsKey("code")) {
            team.setCode(((String) request.get("code")).toUpperCase());
        }
        
        Team savedTeam = teamRepository.save(team);
        return ResponseEntity.ok(savedTeam);
    }
    
    @DeleteMapping("/admin/teams/{id}")
    public ResponseEntity<Void> deleteTeam(@PathVariable Long id) {
        Team team = teamRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Team not found"));
        
        teamRepository.delete(team);
        return ResponseEntity.noContent().build();
    }
}
