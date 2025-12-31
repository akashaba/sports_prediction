package com.sportspred.service;

import com.sportspred.entity.Fixture;
import com.sportspred.entity.Prediction;
import org.springframework.stereotype.Service;

@Service
public class ScoringService {
    
    /**
     * Calculate points for a prediction based on the fixture result.
     * Rules:
     * - Exact score match: 5 points
     * - Correct outcome (win/draw/loss) but wrong score: 3 points
     * - Wrong outcome: 0 points
     */
    public int calculatePoints(Prediction prediction, Fixture fixture) {
        Integer predHome = prediction.getPredictedHomeScore();
        Integer predAway = prediction.getPredictedAwayScore();
        Integer actualHome = fixture.getHomeScore();
        Integer actualAway = fixture.getAwayScore();
        
        // Validate that result is set
        if (actualHome == null || actualAway == null) {
            return 0;
        }
        
        // Check for exact score match
        if (predHome.equals(actualHome) && predAway.equals(actualAway)) {
            return 5;
        }
        
        // Determine predicted and actual outcomes
        String predictedOutcome = getOutcome(predHome, predAway);
        String actualOutcome = getOutcome(actualHome, actualAway);
        
        // Check if outcome is correct
        if (predictedOutcome.equals(actualOutcome)) {
            return 3;
        }
        
        // Wrong outcome
        return 0;
    }
    
    /**
     * Determine the outcome of a match (HOME_WIN, AWAY_WIN, or DRAW).
     */
    private String getOutcome(int homeScore, int awayScore) {
        if (homeScore > awayScore) {
            return "HOME_WIN";
        } else if (awayScore > homeScore) {
            return "AWAY_WIN";
        } else {
            return "DRAW";
        }
    }
}
