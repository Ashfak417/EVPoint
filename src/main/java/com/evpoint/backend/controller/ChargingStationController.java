package com.evpoint.backend.controller;

import com.evpoint.backend.dto.ApiResponse;
import com.evpoint.backend.dto.ChargingStationResponse;
import com.evpoint.backend.service.ChargingStationService;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/stations")
@RequiredArgsConstructor
public class ChargingStationController {

    private final ChargingStationService chargingStationService;

    @GetMapping
    public ResponseEntity<ApiResponse<List<ChargingStationResponse>>> getStations() {
        return ResponseEntity.ok(
                ApiResponse.success("Charging stations retrieved successfully", chargingStationService.getAllStations())
        );
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<ChargingStationResponse>> getStation(@PathVariable Long id) {
        return ResponseEntity.ok(
                ApiResponse.success("Charging station retrieved successfully", chargingStationService.getStationById(id))
        );
    }

    @GetMapping("/city/{city}")
    public ResponseEntity<ApiResponse<List<ChargingStationResponse>>> getStationsByCity(@PathVariable String city) {
        return ResponseEntity.ok(
                ApiResponse.success("Charging stations retrieved successfully", chargingStationService.getStationsByCity(city))
        );
    }

    @GetMapping("/status/{status}")
    public ResponseEntity<ApiResponse<List<ChargingStationResponse>>> getStationsByStatus(@PathVariable String status) {
        return ResponseEntity.ok(
                ApiResponse.success("Charging stations retrieved successfully", chargingStationService.getStationsByStatus(status))
        );
    }

    @GetMapping("/search")
    public ResponseEntity<ApiResponse<List<ChargingStationResponse>>> searchStations(@RequestParam String query) {
        return ResponseEntity.ok(
                ApiResponse.success("Charging stations retrieved successfully", chargingStationService.searchStations(query))
        );
    }

    @GetMapping("/nearby")
    public ResponseEntity<ApiResponse<List<ChargingStationResponse>>> getNearbyStations(
            @RequestParam double lat,
            @RequestParam double lng,
            @RequestParam(defaultValue = "20") double radiusKm
    ) {
        return ResponseEntity.ok(
                ApiResponse.success(
                        "Nearby charging stations retrieved successfully",
                        chargingStationService.getNearbyStations(lat, lng, radiusKm)
                )
        );
    }
}
