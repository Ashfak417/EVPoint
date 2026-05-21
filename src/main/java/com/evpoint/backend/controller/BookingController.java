package com.evpoint.backend.controller;

import com.evpoint.backend.dto.ApiResponse;
import com.evpoint.backend.dto.BookingAvailabilitySlotResponse;
import com.evpoint.backend.dto.BookingRequest;
import com.evpoint.backend.dto.BookingResponse;
import com.evpoint.backend.service.BookingService;
import jakarta.validation.Valid;
import java.time.LocalDate;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/bookings")
@RequiredArgsConstructor
public class BookingController {

    private final BookingService bookingService;

    @PostMapping
    public ResponseEntity<ApiResponse<BookingResponse>> createBooking(@Valid @RequestBody BookingRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("Booking created successfully", bookingService.createBooking(request)));
    }

    @GetMapping("/my")
    public ResponseEntity<ApiResponse<List<BookingResponse>>> getMyBookings() {
        return ResponseEntity.ok(
                ApiResponse.success("Bookings retrieved successfully", bookingService.getMyBookings())
        );
    }

    @GetMapping("/my/status/{status}")
    public ResponseEntity<ApiResponse<List<BookingResponse>>> getMyBookingsByStatus(@PathVariable String status) {
        return ResponseEntity.ok(
                ApiResponse.success("Bookings retrieved successfully", bookingService.getMyBookingsByStatus(status))
        );
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<BookingResponse>> getBookingById(@PathVariable Long id) {
        return ResponseEntity.ok(
                ApiResponse.success("Booking retrieved successfully", bookingService.getBookingById(id))
        );
    }

    @PatchMapping("/{id}/cancel")
    public ResponseEntity<ApiResponse<BookingResponse>> cancelBooking(@PathVariable Long id) {
        return ResponseEntity.ok(
                ApiResponse.success("Booking canceled successfully", bookingService.cancelBooking(id))
        );
    }

    @PatchMapping("/{id}/complete")
    public ResponseEntity<ApiResponse<BookingResponse>> completeBooking(@PathVariable Long id) {
        return ResponseEntity.ok(
                ApiResponse.success("Booking marked as completed", bookingService.completeBooking(id))
        );
    }

    @PostMapping("/{id}/book-again")
    public ResponseEntity<ApiResponse<BookingResponse>> bookAgain(@PathVariable Long id) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("Booking created successfully", bookingService.bookAgain(id)));
    }

    @GetMapping("/availability")
    public ResponseEntity<ApiResponse<List<BookingAvailabilitySlotResponse>>> getAvailability(
            @RequestParam Long stationId,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date
    ) {
        return ResponseEntity.ok(
                ApiResponse.success(
                        "Booking availability retrieved successfully",
                        bookingService.getAvailability(stationId, date)
                )
        );
    }
}
