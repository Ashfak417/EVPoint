package com.evpoint.backend.util;

import com.evpoint.backend.dto.BookingResponse;
import com.evpoint.backend.entity.Booking;
import org.springframework.stereotype.Component;

@Component
public class BookingMapper {

    public BookingResponse toResponse(Booking booking) {
        return BookingResponse.builder()
                .id(booking.getId())
                .stationId(booking.getChargingStation().getId())
                .stationName(booking.getChargingStation().getName())
                .stationAddress(booking.getChargingStation().getAddress())
                .stationCity(booking.getChargingStation().getCity())
                .stationImageUrl(booking.getChargingStation().getImageUrl())
                .chargingSpeed(booking.getChargingStation().getChargingSpeed())
                .vehicleId(booking.getVehicle().getId())
                .vehicleName(booking.getVehicle().getBrand() + " " + booking.getVehicle().getModel())
                .vehiclePlateNumber(booking.getVehicle().getPlateNumber())
                .chargerType(booking.getChargerType())
                .stationConnectorTypes(booking.getChargingStation().getConnectorTypes())
                .bookingDate(booking.getBookingDate())
                .arrivalTime(booking.getArrivalTime())
                .duration(booking.getDuration())
                .amount(booking.getAmount())
                .tax(booking.getTax())
                .totalAmount(booking.getTotalAmount())
                .paymentMethod(booking.getPaymentMethod())
                .status(booking.getStatus())
                .createdAt(booking.getCreatedAt())
                .updatedAt(booking.getUpdatedAt())
                .build();
    }
}
