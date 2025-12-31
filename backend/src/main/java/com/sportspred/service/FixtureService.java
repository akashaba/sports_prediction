package com.sportspred.service;

import com.sportspred.dto.request.CreateFixtureRequest;
import com.sportspred.dto.request.UpdateResultRequest;
import com.sportspred.entity.Fixture;
import com.sportspred.entity.LeagueStanding;
import com.sportspred.entity.Matchday;
import com.sportspred.entity.Prediction;
import com.sportspred.entity.Team;
import com.sportspred.exception.InvalidOperationException;
import com.sportspred.exception.ResourceNotFoundException;
import com.sportspred.repository.FixtureRepository;
import com.sportspred.repository.LeagueStandingRepository;
import com.sportspred.repository.MatchdayRepository;
import com.sportspred.repository.PredictionRepository;
import com.sportspred.repository.TeamRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class FixtureService {
    
    private final FixtureRepository fixtureRepository;
    private final MatchdayRepository matchdayRepository;
    private final TeamRepository teamRepository;
    private final PredictionRepository predictionRepository;
    private final ScoringService scoringService;
    private final LeagueStandingRepository standingRepository;
    
    @Transactional
    public Fixture createFixture(CreateFixtureRequest request) {
        Matchday matchday = matchdayRepository.findById(request.getMatchdayId())
                .orElseThrow(() -> new ResourceNotFoundException("Matchday not found"));
        
        Team homeTeam = teamRepository.findById(request.getHomeTeamId())
                .orElseThrow(() -> new ResourceNotFoundException("Home team not found"));
        
        Team awayTeam = teamRepository.findById(request.getAwayTeamId())
                .orElseThrow(() -> new ResourceNotFoundException("Away team not found"));
        
        if (homeTeam.getId().equals(awayTeam.getId())) {
            throw new InvalidOperationException("Home team and away team cannot be the same");
        }
        
        if (!homeTeam.getDivision().equals(matchday.getDivision()) || 
            !awayTeam.getDivision().equals(matchday.getDivision())) {
            throw new InvalidOperationException("Teams must belong to the same division as the matchday");
        }
        
        Fixture fixture = new Fixture();
        fixture.setMatchday(matchday);
        fixture.setHomeTeam(homeTeam);
        fixture.setAwayTeam(awayTeam);
        fixture.setStatus(Fixture.Status.SCHEDULED);
        
        return fixtureRepository.save(fixture);
    }
    
    public List<Fixture> getFixturesByMatchday(Long matchdayId) {
        return fixtureRepository.findByMatchdayId(matchdayId);
    }
    
    public Fixture getFixtureById(Long fixtureId) {
        return fixtureRepository.findById(fixtureId)
                .orElseThrow(() -> new ResourceNotFoundException("Fixture not found"));
    }
    
    @Transactional
    public Fixture updateResult(Long fixtureId, UpdateResultRequest request) {
        Fixture fixture = getFixtureById(fixtureId);
        Long matchdayId = fixture.getMatchday().getId();
        
        fixture.setHomeScore(request.getHomeScore());
        fixture.setAwayScore(request.getAwayScore());
        fixture.setStatus(Fixture.Status.COMPLETED);
        
        Fixture savedFixture = fixtureRepository.save(fixture);
        
        // Calculate points for all predictions
        List<Prediction> predictions = predictionRepository.findByFixtureId(fixtureId);
        for (Prediction prediction : predictions) {
            int points = scoringService.calculatePoints(prediction, savedFixture);
            prediction.setPoints(points);
            predictionRepository.save(prediction);
            
            // Update league standings
            updateLeagueStanding(prediction, matchdayId);
        }
        
        return savedFixture;
    }
    
    private void updateLeagueStanding(Prediction prediction, Long matchdayId) {
        LeagueStanding standing = standingRepository
                .findByLeagueIdAndUserId(prediction.getLeague().getId(), prediction.getUser().getId())
                .orElse(new LeagueStanding());
        
        int points = prediction.getPoints() != null ? prediction.getPoints() : 0;
        boolean isExactScore = points == 5;
        boolean isCorrectOutcome = points == 3; // Only count as correct outcome if NOT exact score
        
        if (standing.getId() == null) {
            // New standing
            standing.setLeague(prediction.getLeague());
            standing.setUser(prediction.getUser());
            standing.setTotalPoints(points);
            standing.setMatchdaysPlayed(1);
            standing.setCorrectScores(isExactScore ? 1 : 0);
            standing.setCorrectOutcomes(isCorrectOutcome ? 1 : 0);
            standing.setLastMatchdayPoints(points);
            standing.setLastMatchdayId(matchdayId);
        } else {
            // Check if this is a new matchday
            if (standing.getLastMatchdayId() == null || !standing.getLastMatchdayId().equals(matchdayId)) {
                // New matchday - reset lastMatchdayPoints and increment matchdaysPlayed
                standing.setMatchdaysPlayed(standing.getMatchdaysPlayed() + 1);
                standing.setLastMatchdayPoints(points);
                standing.setLastMatchdayId(matchdayId);
            } else {
                // Same matchday - accumulate lastMatchdayPoints
                standing.setLastMatchdayPoints(standing.getLastMatchdayPoints() + points);
            }
            
            standing.setTotalPoints(standing.getTotalPoints() + points);
            if (isExactScore) {
                standing.setCorrectScores(standing.getCorrectScores() + 1);
            }
            if (isCorrectOutcome) {
                standing.setCorrectOutcomes(standing.getCorrectOutcomes() + 1);
            }
        }
        
        standingRepository.save(standing);
    }
}
