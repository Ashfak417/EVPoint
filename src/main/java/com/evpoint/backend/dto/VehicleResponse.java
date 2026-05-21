package com.evpoint.backend.dto;

import com.fasterxml.jackson.annotation.JsonProperty;
import java.time.LocalDateTime;
import java.util.List;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class VehicleResponse {

    private Long id;
    private String brand;
    private String model;
    private Integer year;
    private String plateNumber;
    private String color;
    private String batteryCapacity;
    private String maxPower;
    private String nickname;
    private String imageUrl;

    @JsonProperty("isDefault")
    private boolean isDefault;

    private List<String> connectorTypes;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
