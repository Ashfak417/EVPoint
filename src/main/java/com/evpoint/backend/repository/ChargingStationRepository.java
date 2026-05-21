package com.evpoint.backend.repository;

import com.evpoint.backend.entity.ChargingStation;
import com.evpoint.backend.entity.ChargingStationStatus;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface ChargingStationRepository extends JpaRepository<ChargingStation, Long> {

    List<ChargingStation> findAllByOrderByCityAscNameAsc();

    Optional<ChargingStation> findById(Long id);

    List<ChargingStation> findAllByCityIgnoreCaseOrderByRatingDescNameAsc(String city);

    List<ChargingStation> findAllByStatusOrderByRatingDescNameAsc(ChargingStationStatus status);

    @Query("""
            select station
            from ChargingStation station
            where lower(station.name) like lower(concat('%', :query, '%'))
               or lower(station.address) like lower(concat('%', :query, '%'))
               or lower(station.city) like lower(concat('%', :query, '%'))
            order by station.rating desc, station.name asc
            """)
    List<ChargingStation> search(@Param("query") String query);
}
