package com.evpoint.backend.service;

import com.evpoint.backend.dto.VehicleRequest;
import com.evpoint.backend.dto.VehicleResponse;
import com.evpoint.backend.entity.User;
import com.evpoint.backend.entity.Vehicle;
import com.evpoint.backend.exception.DuplicatePlateNumberException;
import com.evpoint.backend.exception.ResourceNotFoundException;
import com.evpoint.backend.repository.VehicleRepository;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class VehicleService {

    private final VehicleRepository vehicleRepository;
    private final CurrentUserService currentUserService;

    @Transactional(readOnly = true)
    public List<VehicleResponse> getUserVehicles() {
        User user = currentUserService.getAuthenticatedUser();

        return vehicleRepository.findAllByUserIdOrderByDefaultVehicleDescUpdatedAtDesc(user.getId()).stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public VehicleResponse getVehicleById(Long id) {
        return toResponse(getOwnedVehicle(id));
    }

    @Transactional
    public VehicleResponse createVehicle(VehicleRequest request) {
        User user = currentUserService.getAuthenticatedUser();
        String normalizedPlateNumber = normalizePlateNumber(request.getPlateNumber());

        if (vehicleRepository.existsByUserIdAndPlateNumberIgnoreCase(user.getId(), normalizedPlateNumber)) {
            throw new DuplicatePlateNumberException("A vehicle with this plate number already exists");
        }

        boolean firstVehicle = !vehicleRepository.existsByUserId(user.getId());
        boolean shouldBeDefault = Boolean.TRUE.equals(request.getIsDefault()) || firstVehicle;

        if (shouldBeDefault) {
            clearCurrentDefault(user.getId(), null);
        }

        Vehicle vehicle = Vehicle.builder()
                .user(user)
                .defaultVehicle(shouldBeDefault)
                .build();

        applyRequest(vehicle, request, normalizedPlateNumber);

        return toResponse(vehicleRepository.save(vehicle));
    }

    @Transactional
    public VehicleResponse updateVehicle(Long id, VehicleRequest request) {
        Vehicle vehicle = getOwnedVehicle(id);
        String normalizedPlateNumber = normalizePlateNumber(request.getPlateNumber());

        if (vehicleRepository.existsByUserIdAndPlateNumberIgnoreCaseAndIdNot(
                vehicle.getUser().getId(),
                normalizedPlateNumber,
                vehicle.getId()
        )) {
            throw new DuplicatePlateNumberException("A vehicle with this plate number already exists");
        }

        boolean shouldBeDefault = Boolean.TRUE.equals(request.getIsDefault());

        if (shouldBeDefault) {
            clearCurrentDefault(vehicle.getUser().getId(), vehicle.getId());
        }

        applyRequest(vehicle, request, normalizedPlateNumber);
        vehicle.setDefaultVehicle(shouldBeDefault);

        return toResponse(vehicleRepository.save(vehicle));
    }

    @Transactional
    public void deleteVehicle(Long id) {
        Vehicle vehicle = getOwnedVehicle(id);
        Long userId = vehicle.getUser().getId();
        boolean wasDefault = vehicle.isDefaultVehicle();

        vehicleRepository.delete(vehicle);

        if (wasDefault) {
            vehicleRepository.findFirstByUserIdAndIdNotOrderByUpdatedAtDescCreatedAtDesc(userId, id)
                    .ifPresent(nextVehicle -> {
                        nextVehicle.setDefaultVehicle(true);
                        vehicleRepository.save(nextVehicle);
                    });
        }
    }

    @Transactional
    public VehicleResponse setDefaultVehicle(Long id) {
        Vehicle vehicle = getOwnedVehicle(id);
        clearCurrentDefault(vehicle.getUser().getId(), vehicle.getId());
        vehicle.setDefaultVehicle(true);
        return toResponse(vehicleRepository.save(vehicle));
    }

    private Vehicle getOwnedVehicle(Long id) {
        User user = currentUserService.getAuthenticatedUser();

        return vehicleRepository.findByIdAndUserId(id, user.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Vehicle not found"));
    }

    private void clearCurrentDefault(Long userId, Long excludeVehicleId) {
        vehicleRepository.findByUserIdAndDefaultVehicleTrue(userId)
                .filter(existing -> excludeVehicleId == null || !existing.getId().equals(excludeVehicleId))
                .ifPresent(existing -> {
                    existing.setDefaultVehicle(false);
                    vehicleRepository.save(existing);
                });
    }

    private void applyRequest(Vehicle vehicle, VehicleRequest request, String normalizedPlateNumber) {
        vehicle.setBrand(request.getBrand().trim());
        vehicle.setModel(request.getModel().trim());
        vehicle.setYear(request.getYear());
        vehicle.setPlateNumber(normalizedPlateNumber);
        vehicle.setColor(normalizeOptional(request.getColor(), "White"));
        vehicle.setBatteryCapacity(request.getBatteryCapacity().trim());
        vehicle.setMaxPower(request.getMaxPower().trim());
        vehicle.setNickname(normalizeOptional(request.getNickname(), null));
        vehicle.setImageUrl(normalizeOptional(request.getImageUrl(), null));
        vehicle.setConnectorTypes(
                request.getConnectorTypes().stream()
                        .map(String::trim)
                        .filter(value -> !value.isBlank())
                        .distinct()
                        .toList()
        );
    }

    private String normalizePlateNumber(String plateNumber) {
        return plateNumber.trim().toUpperCase();
    }

    private String normalizeOptional(String value, String fallback) {
        if (value == null) {
            return fallback;
        }

        String normalized = value.trim();
        return normalized.isBlank() ? fallback : normalized;
    }

    private VehicleResponse toResponse(Vehicle vehicle) {
        return VehicleResponse.builder()
                .id(vehicle.getId())
                .brand(vehicle.getBrand())
                .model(vehicle.getModel())
                .year(vehicle.getYear())
                .plateNumber(vehicle.getPlateNumber())
                .color(vehicle.getColor())
                .batteryCapacity(vehicle.getBatteryCapacity())
                .maxPower(vehicle.getMaxPower())
                .nickname(vehicle.getNickname())
                .imageUrl(vehicle.getImageUrl())
                .isDefault(vehicle.isDefaultVehicle())
                .connectorTypes(vehicle.getConnectorTypes())
                .createdAt(vehicle.getCreatedAt())
                .updatedAt(vehicle.getUpdatedAt())
                .build();
    }
}
