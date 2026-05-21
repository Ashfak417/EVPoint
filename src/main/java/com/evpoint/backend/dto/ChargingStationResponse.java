package com.evpoint.backend.dto;

import com.evpoint.backend.entity.ChargingSpeed;
import com.evpoint.backend.entity.ChargingStationStatus;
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
public class ChargingStationResponse {

    private Long id;
    private String name;
    private String address;
    private String city;
    private Double latitude;
    private Double longitude;
    private ChargingStationStatus status;
    private Double rating;
    private Integer reviewCount;
    private Double distanceKm;
    private Integer chargerCount;
    private Integer availableChargers;
    private List<String> connectorTypes;
    private List<String> amenities;
    private String openingHours;
    private ChargingSpeed chargingSpeed;
    private String imageUrl;
    private String description;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
