package com.sportspred.dto.request;

import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class CreateFixtureRequest {
    @NotNull(message = "Matchday ID is required")
    private Long matchdayId;
    
    @NotNull(message = "Home team ID is required")
    private Long homeTeamId;
    
    @NotNull(message = "Away team ID is required")
    private Long awayTeamId;
}
