package com.sportspred.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
public class CreateLeagueRequest {
    @NotBlank(message = "League name is required")
    private String name;
    
    @NotNull(message = "Division ID is required")
    private Long divisionId;
    
    @Size(min = 6, max = 6, message = "League code must be exactly 6 characters")
    private String code;
}
