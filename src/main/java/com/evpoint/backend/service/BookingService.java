package com.evpoint.backend.service;

import com.evpoint.backend.dto.BookingAvailabilitySlotResponse;
import com.evpoint.backend.dto.BookingRequest;
import com.evpoint.backend.dto.BookingResponse;
import com.evpoint.backend.entity.Booking;
import com.evpoint.backend.entity.BookingStatus;
import com.evpoint.backend.entity.ChargingDuration;
import com.evpoint.backend.entity.ChargingStation;
import com.evpoint.backend.entity.ChargingStationStatus;
import com.evpoint.backend.entity.User;
import com.evpoint.backend.entity.Vehicle;
import com.evpoint.backend.exception.BadRequestException;
import com.evpoint.backend.exception.ResourceNotFoundException;
import com.evpoint.backend.repository.BookingRepository;
import com.evpoint.backend.repository.ChargingStationRepository;
import com.evpoint.backend.repository.VehicleRepository;
import com.evpoint.backend.util.BookingMapper;
import java.time.LocalDate;
import java.time.LocalTime;
import java.time.format.DateTimeFormatter;
import java.util.Comparator;
import java.util.List;
import java.util.stream.IntStream;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class BookingService {

    private static final DateTimeFormatter SLOT_FORMATTER = DateTimeFormatter.ofPattern("HH:mm");
    private static final LocalTime FIRST_SLOT = LocalTime.of(8, 0);
    private static final LocalTime LAST_SLOT = LocalTime.of(22, 0);
    private static final double TAX_AMOUNT = 0.0;

    private final BookingRepository bookingRepository;
    private final VehicleRepository vehicleRepository;
    private final ChargingStationRepository chargingStationRepository;
    private final CurrentUserService currentUserService;
    private final BookingMapper bookingMapper;

    @Transactional
    public BookingResponse createBooking(BookingRequest request) {
        User user = currentUserService.getAuthenticatedUser();
        Vehicle vehicle = getOwnedVehicle(user.getId(), request.getVehicleId());
        ChargingStation station = getStation(request.getStationId());
        ChargingDuration duration = ChargingDuration.fromValue(request.getDuration());

        validateStationCanBeBooked(station);
        validateChargerType(station, request.getChargerType());
        validateBookingDateTime(request.getBookingDate(), request.getArrivalTime());
        ensureSlotIsBookable(station, request.getBookingDate(), request.getArrivalTime());

        double amount = duration.getAmount();
        double total = amount + TAX_AMOUNT;

        Booking booking = Booking.builder()
                .user(user)
                .vehicle(vehicle)
                .chargingStation(station)
                .chargerType(request.getChargerType().trim())
                .bookingDate(request.getBookingDate())
                .arrivalTime(request.getArrivalTime())
                .duration(duration)
                .amount(amount)
                .tax(TAX_AMOUNT)
                .totalAmount(total)
                .paymentMethod(request.getPaymentMethod())
                .status(BookingStatus.UPCOMING)
                .build();

        return bookingMapper.toResponse(bookingRepository.save(booking));
    }

    @Transactional(readOnly = true)
    public List<BookingResponse> getMyBookings() {
        User user = currentUserService.getAuthenticatedUser();

        return bookingRepository.findAllByUserId(user.getId()).stream()
                .sorted(defaultComparator())
                .map(bookingMapper::toResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<BookingResponse> getMyBookingsByStatus(String status) {
        User user = currentUserService.getAuthenticatedUser();
        BookingStatus bookingStatus = parseStatus(status);

        return bookingRepository.findAllByUserIdAndStatus(user.getId(), bookingStatus).stream()
                .sorted(statusComparator(bookingStatus))
                .map(bookingMapper::toResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public BookingResponse getBookingById(Long id) {
        return bookingMapper.toResponse(getOwnedBooking(id));
    }

    @Transactional
    public BookingResponse cancelBooking(Long id) {
        Booking booking = getOwnedBooking(id);

        if (booking.getStatus() != BookingStatus.UPCOMING) {
            throw new BadRequestException("Only upcoming bookings can be canceled");
        }

        booking.setStatus(BookingStatus.CANCELED);
        return bookingMapper.toResponse(bookingRepository.save(booking));
    }

    @Transactional
    public BookingResponse completeBooking(Long id) {
        Booking booking = getOwnedBooking(id);

        if (booking.getStatus() != BookingStatus.UPCOMING) {
            throw new BadRequestException("Only upcoming bookings can be completed");
        }

        booking.setStatus(BookingStatus.COMPLETED);
        return bookingMapper.toResponse(bookingRepository.save(booking));
    }

    @Transactional
    public BookingResponse bookAgain(Long id) {
        Booking existing = getOwnedBooking(id);
        ChargingStation station = existing.getChargingStation();

        validateStationCanBeBooked(station);

        LocalDate startDate = LocalDate.now().plusDays(1);
        for (int offset = 0; offset < 30; offset += 1) {
            LocalDate candidateDate = startDate.plusDays(offset);
            if (isSlotAvailable(station, candidateDate, existing.getArrivalTime())) {
                Booking booking = Booking.builder()
                        .user(existing.getUser())
                        .vehicle(existing.getVehicle())
                        .chargingStation(station)
                        .chargerType(existing.getChargerType())
                        .bookingDate(candidateDate)
                        .arrivalTime(existing.getArrivalTime())
                        .duration(existing.getDuration())
                        .amount(existing.getAmount())
                        .tax(existing.getTax())
                        .totalAmount(existing.getTotalAmount())
                        .paymentMethod(existing.getPaymentMethod())
                        .status(BookingStatus.UPCOMING)
                        .build();

                return bookingMapper.toResponse(bookingRepository.save(booking));
            }
        }

        throw new BadRequestException("No suitable slot is available to book this session again");
    }

    @Transactional(readOnly = true)
    public List<BookingAvailabilitySlotResponse> getAvailability(Long stationId, LocalDate date) {
        ChargingStation station = getStation(stationId);
        validateStationCanBeBooked(station);

        return buildSlots(station, date);
    }

    private List<BookingAvailabilitySlotResponse> buildSlots(ChargingStation station, LocalDate date) {
        return IntStream.rangeClosed(FIRST_SLOT.getHour(), LAST_SLOT.getHour())
                .mapToObj(hour -> LocalTime.of(hour, 0))
                .map(time -> BookingAvailabilitySlotResponse.builder()
                        .time(time.format(SLOT_FORMATTER))
                        .status(resolveSlotStatus(station, date, time))
                        .build())
                .toList();
    }

    private String resolveSlotStatus(ChargingStation station, LocalDate date, LocalTime time) {
        long count = bookingRepository.countByChargingStationIdAndBookingDateAndArrivalTimeAndStatus(
                station.getId(),
                date,
                time,
                BookingStatus.UPCOMING
        );

        if (count == 0) {
            return "AVAILABLE";
        }

        if (count >= station.getChargerCount()) {
            return "FULL";
        }

        return "LIMITED";
    }

    private boolean isSlotAvailable(ChargingStation station, LocalDate date, LocalTime time) {
        return !"FULL".equals(resolveSlotStatus(station, date, time));
    }

    private void ensureSlotIsBookable(ChargingStation station, LocalDate date, LocalTime time) {
        if ("FULL".equals(resolveSlotStatus(station, date, time))) {
            throw new BadRequestException("This time slot is fully booked");
        }
    }

    private void validateBookingDateTime(LocalDate bookingDate, LocalTime arrivalTime) {
        if (bookingDate.isBefore(LocalDate.now())) {
            throw new BadRequestException("Booking date cannot be in the past");
        }

        if (bookingDate.isEqual(LocalDate.now()) && arrivalTime.isBefore(LocalTime.now().withSecond(0).withNano(0))) {
            throw new BadRequestException("Arrival time must be in the future");
        }

        if (arrivalTime.isBefore(FIRST_SLOT) || arrivalTime.isAfter(LAST_SLOT)) {
            throw new BadRequestException("Arrival time must be between 08:00 and 22:00");
        }

        if (arrivalTime.getMinute() != 0) {
            throw new BadRequestException("Arrival time must align with hourly slots");
        }
    }

    private void validateStationCanBeBooked(ChargingStation station) {
        if (station.getStatus() == ChargingStationStatus.CLOSED || station.getStatus() == ChargingStationStatus.MAINTENANCE) {
            throw new BadRequestException("This charging station is currently unavailable for booking");
        }
    }

    private void validateChargerType(ChargingStation station, String chargerType) {
        String normalized = chargerType == null ? "" : chargerType.trim();

        if (normalized.isBlank()) {
            throw new BadRequestException("Charger type is required");
        }

        boolean supported = station.getConnectorTypes().stream()
                .anyMatch(type -> type.equalsIgnoreCase(normalized));

        if (!supported) {
            throw new BadRequestException("Selected charger type is not available at this station");
        }
    }

    private Vehicle getOwnedVehicle(Long userId, Long vehicleId) {
        return vehicleRepository.findByIdAndUserId(vehicleId, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Vehicle not found"));
    }

    private ChargingStation getStation(Long stationId) {
        return chargingStationRepository.findById(stationId)
                .orElseThrow(() -> new ResourceNotFoundException("Charging station not found"));
    }

    private Booking getOwnedBooking(Long bookingId) {
        User user = currentUserService.getAuthenticatedUser();

        return bookingRepository.findByIdAndUserId(bookingId, user.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Booking not found"));
    }

    private BookingStatus parseStatus(String status) {
        try {
            return BookingStatus.valueOf(status.trim().toUpperCase());
        } catch (Exception ex) {
            throw new BadRequestException("Invalid booking status");
        }
    }

    private Comparator<Booking> defaultComparator() {
        return Comparator.comparing(Booking::getBookingDate).reversed()
                .thenComparing(Booking::getArrivalTime, Comparator.reverseOrder());
    }

    private Comparator<Booking> statusComparator(BookingStatus status) {
        if (status == BookingStatus.UPCOMING) {
            return Comparator.comparing(Booking::getBookingDate)
                    .thenComparing(Booking::getArrivalTime);
        }

        return defaultComparator();
    }
}
