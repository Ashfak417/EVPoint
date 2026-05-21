package com.evpoint.backend.util;

import com.evpoint.backend.dto.ChargingStationResponse;
import com.evpoint.backend.entity.ChargingStation;
import org.springframework.stereotype.Component;

@Component
public class ChargingStationMapper {

    public ChargingStationResponse toResponse(ChargingStation station) {
        return toResponse(station, station.getDistanceKm());
    }

    public ChargingStationResponse toResponse(ChargingStation station, Double distanceKm) {
        return ChargingStationResponse.builder()
                .id(station.getId())
                .name(station.getName())
                .address(station.getAddress())
                .city(station.getCity())
                .latitude(station.getLatitude())
                .longitude(station.getLongitude())
                .status(station.getStatus())
                .rating(station.getRating())
                .reviewCount(station.getReviewCount())
                .distanceKm(distanceKm)
                .chargerCount(station.getChargerCount())
                .availableChargers(station.getAvailableChargers())
                .connectorTypes(station.getConnectorTypes())
                .amenities(station.getAmenities())
                .openingHours(station.getOpeningHours())
                .chargingSpeed(station.getChargingSpeed())
                .imageUrl(station.getImageUrl())
                .description(station.getDescription())
                .createdAt(station.getCreatedAt())
                .updatedAt(station.getUpdatedAt())
                .build();
    }
}
