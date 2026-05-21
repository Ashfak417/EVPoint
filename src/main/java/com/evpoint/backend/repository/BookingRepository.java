package com.evpoint.backend.repository;

import com.evpoint.backend.entity.Booking;
import com.evpoint.backend.entity.BookingStatus;
import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface BookingRepository extends JpaRepository<Booking, Long> {

    List<Booking> findAllByUserId(Long userId);

    List<Booking> findAllByUserIdAndStatus(Long userId, BookingStatus status);

    Optional<Booking> findByIdAndUserId(Long id, Long userId);

    long countByChargingStationIdAndBookingDateAndArrivalTimeAndStatus(
            Long chargingStationId,
            LocalDate bookingDate,
            LocalTime arrivalTime,
            BookingStatus status
    );
}
