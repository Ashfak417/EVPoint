package com.evpoint.backend.service;

import com.evpoint.backend.dto.ChargingStationResponse;
import com.evpoint.backend.entity.ChargingStation;
import com.evpoint.backend.entity.ChargingStationStatus;
import com.evpoint.backend.exception.BadRequestException;
import com.evpoint.backend.exception.ResourceNotFoundException;
import com.evpoint.backend.repository.ChargingStationRepository;
import com.evpoint.backend.util.ChargingStationMapper;
import java.util.Comparator;
import java.util.List;
import java.util.Locale;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class ChargingStationService {

    private final ChargingStationRepository chargingStationRepository;
    private final ChargingStationMapper chargingStationMapper;

    @Transactional(readOnly = true)
    public List<ChargingStationResponse> getAllStations() {
        return chargingStationRepository.findAllByOrderByCityAscNameAsc().stream()
                .map(chargingStationMapper::toResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public ChargingStationResponse getStationById(Long id) {
        ChargingStation station = chargingStationRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Charging station not found"));
        return chargingStationMapper.toResponse(station);
    }

    @Transactional(readOnly = true)
    public List<ChargingStationResponse> getStationsByCity(String city) {
        return chargingStationRepository.findAllByCityIgnoreCaseOrderByRatingDescNameAsc(city).stream()
                .map(chargingStationMapper::toResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<ChargingStationResponse> getStationsByStatus(String status) {
        ChargingStationStatus parsedStatus = parseStatus(status);

        return chargingStationRepository.findAllByStatusOrderByRatingDescNameAsc(parsedStatus).stream()
                .map(chargingStationMapper::toResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<ChargingStationResponse> searchStations(String query) {
        String normalized = query == null ? "" : query.trim();

        if (normalized.isBlank()) {
            return getAllStations();
        }

        return chargingStationRepository.search(normalized).stream()
                .map(chargingStationMapper::toResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<ChargingStationResponse> getNearbyStations(double latitude, double longitude, double radiusKm) {
        if (radiusKm <= 0) {
            throw new BadRequestException("radiusKm must be greater than zero");
        }

        return chargingStationRepository.findAll().stream()
                .map(station -> new StationDistance(station, haversine(latitude, longitude, station.getLatitude(), station.getLongitude())))
                .filter(entry -> entry.distanceKm() <= radiusKm)
                .sorted(Comparator.comparingDouble(StationDistance::distanceKm))
                .map(entry -> chargingStationMapper.toResponse(entry.station(), roundDistance(entry.distanceKm())))
                .toList();
    }

    private ChargingStationStatus parseStatus(String status) {
        try {
            return ChargingStationStatus.valueOf(status.trim().toUpperCase(Locale.ROOT));
        } catch (Exception ex) {
            throw new BadRequestException("Invalid charging station status");
        }
    }

    private double haversine(double lat1, double lng1, double lat2, double lng2) {
        double earthRadiusKm = 6371.0;
        double dLat = Math.toRadians(lat2 - lat1);
        double dLng = Math.toRadians(lng2 - lng1);
        double originLat = Math.toRadians(lat1);
        double destinationLat = Math.toRadians(lat2);

        double a = Math.sin(dLat / 2) * Math.sin(dLat / 2)
                + Math.cos(originLat) * Math.cos(destinationLat) * Math.sin(dLng / 2) * Math.sin(dLng / 2);

        return earthRadiusKm * (2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)));
    }

    private double roundDistance(double distanceKm) {
        return Math.round(distanceKm * 10.0) / 10.0;
    }

    private record StationDistance(ChargingStation station, double distanceKm) {
    }
}
