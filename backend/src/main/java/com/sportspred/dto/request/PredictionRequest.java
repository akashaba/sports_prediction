package com.sportspred.dto.request;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class PredictionRequest {
    @NotNull(message = "Fixture ID is required")
    private Long fixtureId;
    
    @NotNull(message = "League ID is required")
    private Long leagueId;
    
    @NotNull(message = "Predicted home score is required")
    @Min(value = 0, message = "Score cannot be negative")
    private Integer predictedHomeScore;
    
    @NotNull(message = "Predicted away score is required")
    @Min(value = 0, message = "Score cannot be negative")
    private Integer predictedAwayScore;
}
