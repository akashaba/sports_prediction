package com.sportspred.dto.request;

import lombok.Data;

@Data
public class UpdateProfileRequest {
    private String profilePhoto; // Base64 encoded image
}
