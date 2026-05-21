package com.evpoint.backend.dto;

import com.evpoint.backend.entity.BookingStatus;
import com.evpoint.backend.entity.ChargingDuration;
import com.evpoint.backend.entity.ChargingSpeed;
import com.evpoint.backend.entity.PaymentMethod;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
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
public class BookingResponse {

    private Long id;
    private Long stationId;
    private String stationName;
    private String stationAddress;
    private String stationCity;
    private String stationImageUrl;
    private ChargingSpeed chargingSpeed;
    private Long vehicleId;
    private String vehicleName;
    private String vehiclePlateNumber;
    private String chargerType;
    private List<String> stationConnectorTypes;
    private LocalDate bookingDate;
    private LocalTime arrivalTime;
    private ChargingDuration duration;
    private Double amount;
    private Double tax;
    private Double totalAmount;
    private PaymentMethod paymentMethod;
    private BookingStatus status;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
