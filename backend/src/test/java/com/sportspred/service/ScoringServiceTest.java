package com.sportspred.service;

import com.sportspred.entity.Fixture;
import com.sportspred.entity.Prediction;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.*;

class ScoringServiceTest {
    
    private ScoringService scoringService;
    
    @BeforeEach
    void setUp() {
        scoringService = new ScoringService();
    }
    
    @Test
    void testExactScoreMatch_Returns5Points() {
        // Arrange
        Prediction prediction = createPrediction(2, 1);
        Fixture fixture = createFixture(2, 1);
        
        // Act
        int points = scoringService.calculatePoints(prediction, fixture);
        
        // Assert
        assertEquals(5, points, "Exact score match should return 5 points");
    }
    
    @Test
    void testExactScoreDraw_Returns5Points() {
        // Arrange
        Prediction prediction = createPrediction(2, 2);
        Fixture fixture = createFixture(2, 2);
        
        // Act
        int points = scoringService.calculatePoints(prediction, fixture);
        
        // Assert
        assertEquals(5, points, "Exact draw score should return 5 points");
    }
    
    @Test
    void testCorrectHomeWin_WrongScore_Returns3Points() {
        // Arrange
        Prediction prediction = createPrediction(2, 0);
        Fixture fixture = createFixture(3, 1);
        
        // Act
        int points = scoringService.calculatePoints(prediction, fixture);
        
        // Assert
        assertEquals(3, points, "Correct home win but wrong score should return 3 points");
    }
    
    @Test
    void testCorrectAwayWin_WrongScore_Returns3Points() {
        // Arrange
        Prediction prediction = createPrediction(0, 2);
        Fixture fixture = createFixture(1, 3);
        
        // Act
        int points = scoringService.calculatePoints(prediction, fixture);
        
        // Assert
        assertEquals(3, points, "Correct away win but wrong score should return 3 points");
    }
    
    @Test
    void testCorrectDraw_WrongScore_Returns3Points() {
        // Arrange
        Prediction prediction = createPrediction(0, 0);
        Fixture fixture = createFixture(2, 2);
        
        // Act
        int points = scoringService.calculatePoints(prediction, fixture);
        
        // Assert
        assertEquals(3, points, "Correct draw but wrong score should return 3 points");
    }
    
    @Test
    void testPredictedDraw_ActualHomeWin_Returns0Points() {
        // Arrange
        Prediction prediction = createPrediction(1, 1);
        Fixture fixture = createFixture(2, 1);
        
        // Act
        int points = scoringService.calculatePoints(prediction, fixture);
        
        // Assert
        assertEquals(0, points, "Predicted draw but actual home win should return 0 points");
    }
    
    @Test
    void testPredictedHomeWin_ActualAwayWin_Returns0Points() {
        // Arrange
        Prediction prediction = createPrediction(2, 0);
        Fixture fixture = createFixture(0, 1);
        
        // Act
        int points = scoringService.calculatePoints(prediction, fixture);
        
        // Assert
        assertEquals(0, points, "Predicted home win but actual away win should return 0 points");
    }
    
    @Test
    void testPredictedAwayWin_ActualDraw_Returns0Points() {
        // Arrange
        Prediction prediction = createPrediction(0, 2);
        Fixture fixture = createFixture(1, 1);
        
        // Act
        int points = scoringService.calculatePoints(prediction, fixture);
        
        // Assert
        assertEquals(0, points, "Predicted away win but actual draw should return 0 points");
    }
    
    @Test
    void testHighScoringExactMatch_Returns5Points() {
        // Arrange
        Prediction prediction = createPrediction(4, 3);
        Fixture fixture = createFixture(4, 3);
        
        // Act
        int points = scoringService.calculatePoints(prediction, fixture);
        
        // Assert
        assertEquals(5, points, "High scoring exact match should return 5 points");
    }
    
    @Test
    void testZeroZeroDraw_Returns5Points() {
        // Arrange
        Prediction prediction = createPrediction(0, 0);
        Fixture fixture = createFixture(0, 0);
        
        // Act
        int points = scoringService.calculatePoints(prediction, fixture);
        
        // Assert
        assertEquals(5, points, "0-0 exact score should return 5 points");
    }
    
    @Test
    void testNullActualScore_Returns0Points() {
        // Arrange
        Prediction prediction = createPrediction(2, 1);
        Fixture fixture = new Fixture();
        fixture.setHomeScore(null);
        fixture.setAwayScore(null);
        
        // Act
        int points = scoringService.calculatePoints(prediction, fixture);
        
        // Assert
        assertEquals(0, points, "Null actual scores should return 0 points");
    }
    
    // Helper methods
    private Prediction createPrediction(int homeScore, int awayScore) {
        Prediction prediction = new Prediction();
        prediction.setPredictedHomeScore(homeScore);
        prediction.setPredictedAwayScore(awayScore);
        return prediction;
    }
    
    private Fixture createFixture(int homeScore, int awayScore) {
        Fixture fixture = new Fixture();
        fixture.setHomeScore(homeScore);
        fixture.setAwayScore(awayScore);
        return fixture;
    }
}
