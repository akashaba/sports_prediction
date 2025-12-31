package com.sportspred.controller;

import com.sportspred.entity.LeagueStanding;
import com.sportspred.service.StandingsService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/leagues")
@RequiredArgsConstructor
public class StandingsController {
    
    private final StandingsService standingsService;
    
    @GetMapping("/{leagueId}/standings")
    public ResponseEntity<List<LeagueStanding>> getLeagueStandings(@PathVariable Long leagueId) {
        List<LeagueStanding> standings = standingsService.getLeagueStandings(leagueId);
        return ResponseEntity.ok(standings);
    }
}
