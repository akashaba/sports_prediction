package com.sportspred.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.time.Instant;

@Data
public class CreateMatchdayRequest {
    @NotBlank(message = "Matchday name is required")
    private String name;
    
    @NotNull(message = "Matchday number is required")
    private Integer number;
    
    @NotNull(message = "Division ID is required")
    private Long divisionId;
    
    @NotNull(message = "Start date is required")
    private Instant startDate;
    
    private Instant endDate;
}
