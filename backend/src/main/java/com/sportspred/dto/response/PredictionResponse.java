package com.sportspred.dto.response;

import com.sportspred.entity.Prediction;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class PredictionResponse {
    private Long id;
    private Long fixtureId;
    private Long userId;
    private Long leagueId;
    private Integer predictedHomeScore;
    private Integer predictedAwayScore;
    private Integer points;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
    
    // Additional fields for display
    private String homeTeamName;
    private String awayTeamName;
    private Integer actualHomeScore;
    private Integer actualAwayScore;
    private String fixtureStatus;
    
    public static PredictionResponse fromEntity(Prediction prediction) {
        PredictionResponse response = new PredictionResponse();
        response.setId(prediction.getId());
        response.setFixtureId(prediction.getFixture().getId());
        response.setUserId(prediction.getUser().getId());
        response.setLeagueId(prediction.getLeague().getId());
        response.setPredictedHomeScore(prediction.getPredictedHomeScore());
        response.setPredictedAwayScore(prediction.getPredictedAwayScore());
        response.setPoints(prediction.getPoints());
        response.setCreatedAt(prediction.getCreatedAt());
        response.setUpdatedAt(prediction.getUpdatedAt());
        
        // Add fixture details
        if (prediction.getFixture() != null) {
            response.setHomeTeamName(prediction.getFixture().getHomeTeam().getName());
            response.setAwayTeamName(prediction.getFixture().getAwayTeam().getName());
            response.setActualHomeScore(prediction.getFixture().getHomeScore());
            response.setActualAwayScore(prediction.getFixture().getAwayScore());
            response.setFixtureStatus(prediction.getFixture().getStatus().name());
        }
        
        return response;
    }
}
