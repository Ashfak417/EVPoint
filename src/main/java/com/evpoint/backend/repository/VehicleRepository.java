package com.evpoint.backend.repository;

import com.evpoint.backend.entity.Vehicle;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface VehicleRepository extends JpaRepository<Vehicle, Long> {

    List<Vehicle> findAllByUserIdOrderByDefaultVehicleDescUpdatedAtDesc(Long userId);

    Optional<Vehicle> findByIdAndUserId(Long id, Long userId);

    boolean existsByUserId(Long userId);

    boolean existsByUserIdAndPlateNumberIgnoreCase(Long userId, String plateNumber);

    boolean existsByUserIdAndPlateNumberIgnoreCaseAndIdNot(Long userId, String plateNumber, Long id);

    Optional<Vehicle> findByUserIdAndDefaultVehicleTrue(Long userId);

    Optional<Vehicle> findFirstByUserIdAndIdNotOrderByUpdatedAtDescCreatedAtDesc(Long userId, Long excludedId);
}
