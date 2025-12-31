package com.sportspred.service;

import com.sportspred.entity.League;
import com.sportspred.entity.LeagueStanding;
import com.sportspred.entity.User;
import com.sportspred.repository.LeagueRepository;
import com.sportspred.repository.LeagueStandingRepository;
import com.sportspred.repository.PredictionRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class StandingsService {
    
    private final LeagueStandingRepository standingRepository;
    private final PredictionRepository predictionRepository;
    private final LeagueRepository leagueRepository;
    
    @Transactional(readOnly = true)
    public List<LeagueStanding> getLeagueStandings(Long leagueId) {
        // Get all existing standings
        List<LeagueStanding> existingStandings = standingRepository.findByLeagueIdOrderByTotalPointsDescMatchdaysPlayedDesc(leagueId);
        
        // Get league with members
        League league = leagueRepository.findById(leagueId)
                .orElseThrow(() -> new RuntimeException("League not found"));
        
        // Get IDs of users who already have standings
        Set<Long> usersWithStandings = existingStandings.stream()
                .map(s -> s.getUser().getId())
                .collect(Collectors.toSet());
        
        // Create list with all members
        List<LeagueStanding> allStandings = new ArrayList<>(existingStandings);
        
        // Add members without standings (with 0 points)
        for (User member : league.getMembers()) {
            if (!usersWithStandings.contains(member.getId())) {
                LeagueStanding emptyStanding = new LeagueStanding();
                emptyStanding.setId(0L); // Temporary ID for display
                emptyStanding.setLeague(league);
                emptyStanding.setUser(member);
                emptyStanding.setTotalPoints(0);
                emptyStanding.setMatchdaysPlayed(0);
                emptyStanding.setCorrectScores(0);
                emptyStanding.setCorrectOutcomes(0);
                emptyStanding.setLastMatchdayPoints(0);
                allStandings.add(emptyStanding);
            }
        }
        
        // Sort: by points (desc), then correctScores (desc), then correctOutcomes (desc), then username (asc)
        allStandings.sort(Comparator
                .comparing(LeagueStanding::getTotalPoints).reversed()
                .thenComparing(Comparator.comparing(LeagueStanding::getCorrectScores).reversed())
                .thenComparing(Comparator.comparing(LeagueStanding::getCorrectOutcomes).reversed())
                .thenComparing(s -> s.getUser().getUsername().toLowerCase()));
        
        return allStandings;
    }
    
    @Transactional
    public void updateStandings(Long leagueId, Long userId, int pointsToAdd, boolean isExactScore, boolean isCorrectOutcome) {
        League league = leagueRepository.findById(leagueId)
                .orElseThrow(() -> new RuntimeException("League not found"));
        
        LeagueStanding standing = standingRepository
                .findByLeagueIdAndUserId(leagueId, userId)
                .orElseGet(() -> {
                    LeagueStanding newStanding = new LeagueStanding();
                    newStanding.setLeague(league);
                    newStanding.setUser(league.getMembers().stream()
                            .filter(u -> u.getId().equals(userId))
                            .findFirst()
                            .orElseThrow(() -> new RuntimeException("User not in league")));
                    newStanding.setTotalPoints(0);
                    newStanding.setMatchdaysPlayed(0);
                    newStanding.setCorrectScores(0);
                    newStanding.setCorrectOutcomes(0);
                    return newStanding;
                });
        
        standing.setTotalPoints(standing.getTotalPoints() + pointsToAdd);
        if (isExactScore) {
            standing.setCorrectScores(standing.getCorrectScores() + 1);
        }
        if (isCorrectOutcome) {
            standing.setCorrectOutcomes(standing.getCorrectOutcomes() + 1);
        }
        
        standingRepository.save(standing);
    }
    
    @Transactional
    public void recalculateStandingsForLeague(Long leagueId) {
        // This method would recalculate all standings from predictions
        List<LeagueStanding> standings = standingRepository.findByLeagueIdOrderByTotalPointsDescMatchdaysPlayedDesc(leagueId);
        
        for (LeagueStanding standing : standings) {
            var predictions = predictionRepository
                    .findByUserIdAndLeagueId(standing.getUser().getId(), leagueId);
            
            int totalPoints = predictions.stream()
                    .mapToInt(p -> p.getPoints() != null ? p.getPoints() : 0)
                    .sum();
            
            int correctScores = (int) predictions.stream()
                    .filter(p -> p.getPoints() != null && p.getPoints() == 5)
                    .count();
            
            int correctOutcomes = (int) predictions.stream()
                    .filter(p -> p.getPoints() != null && p.getPoints() >= 3)
                    .count();
            
            standing.setTotalPoints(totalPoints);
            standing.setCorrectScores(correctScores);
            standing.setCorrectOutcomes(correctOutcomes);
            standingRepository.save(standing);
        }
    }
}
