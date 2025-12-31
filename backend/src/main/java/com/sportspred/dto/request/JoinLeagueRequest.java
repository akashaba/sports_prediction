package com.sportspred.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
public class JoinLeagueRequest {
    @NotBlank(message = "League code is required")
    @Size(min = 6, max = 6, message = "League code must be exactly 6 characters")
    private String code;
}
