package com.sportspred.service;

import com.sportspred.dto.request.PredictionRequest;
import com.sportspred.entity.*;
import com.sportspred.exception.InvalidOperationException;
import com.sportspred.exception.ResourceNotFoundException;
import com.sportspred.repository.FixtureRepository;
import com.sportspred.repository.LeagueRepository;
import com.sportspred.repository.PredictionRepository;
import com.sportspred.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class PredictionService {
    
    private final PredictionRepository predictionRepository;
    private final FixtureRepository fixtureRepository;
    private final UserRepository userRepository;
    private final LeagueRepository leagueRepository;
    
    @Transactional
    public Prediction submitPrediction(Long userId, PredictionRequest request) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        
        Fixture fixture = fixtureRepository.findById(request.getFixtureId())
                .orElseThrow(() -> new ResourceNotFoundException("Fixture not found"));
        
        League league = leagueRepository.findById(request.getLeagueId())
                .orElseThrow(() -> new ResourceNotFoundException("League not found"));
        
        // Check if user is a member of the league
        if (!league.getMembers().contains(user)) {
            throw new InvalidOperationException("You are not a member of this league");
        }
        
        // Check if predictions are allowed
        // Predictions are allowed from when the matchday is created until the end date (or start date if no end date)
        Matchday matchday = fixture.getMatchday();
        Instant now = Instant.now();
        Instant deadline = matchday.getEndDate() != null ? matchday.getEndDate() : matchday.getStartDate();
        
        if (now.isAfter(deadline)) {
            throw new InvalidOperationException("Predictions are closed. The deadline has passed.");
        }
        
        // Also check if the fixture itself is already completed
        if (fixture.getStatus() == Fixture.Status.COMPLETED) {
            throw new InvalidOperationException("Cannot predict on a completed fixture.");
        }
        
        // Check if fixture belongs to the same division as the league
        if (!matchday.getDivision().equals(league.getDivision())) {
            throw new InvalidOperationException("Fixture does not belong to this league's division");
        }
        
        // Check if prediction already exists (update instead of create)
        Prediction prediction = predictionRepository
                .findByFixtureIdAndUserIdAndLeagueId(fixture.getId(), userId, league.getId())
                .orElse(new Prediction());
        
        prediction.setFixture(fixture);
        prediction.setUser(user);
        prediction.setLeague(league);
        prediction.setPredictedHomeScore(request.getPredictedHomeScore());
        prediction.setPredictedAwayScore(request.getPredictedAwayScore());
        
        if (prediction.getId() == null) {
            prediction.setCreatedAt(LocalDateTime.now());
        } else {
            prediction.setUpdatedAt(LocalDateTime.now());
        }
        
        return predictionRepository.save(prediction);
    }
    
    public List<Prediction> getUserPredictionsForMatchday(Long userId, Long matchdayId, Long leagueId) {
        return predictionRepository.findByMatchdayIdAndUserIdAndLeagueId(matchdayId, userId, leagueId);
    }
    
    public List<Prediction> getAllPredictionsForMatchday(Long matchdayId, Long leagueId) {
        return predictionRepository.findByMatchdayIdAndLeagueId(matchdayId, leagueId);
    }
    
    public boolean hasUserPredictedForMatchday(Long userId, Long matchdayId, Long leagueId) {
        List<Prediction> predictions = predictionRepository.findByMatchdayIdAndUserIdAndLeagueId(matchdayId, userId, leagueId);
        return !predictions.isEmpty();
    }
    
    public java.util.Map<Long, Boolean> getUserPredictionStatusForMatchdays(Long userId, Long leagueId, List<Long> matchdayIds) {
        java.util.Map<Long, Boolean> statusMap = new java.util.HashMap<>();
        for (Long matchdayId : matchdayIds) {
            statusMap.put(matchdayId, hasUserPredictedForMatchday(userId, matchdayId, leagueId));
        }
        return statusMap;
    }
}
