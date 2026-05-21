package com.evpoint.backend.dto;

import com.fasterxml.jackson.annotation.JsonAlias;
import com.fasterxml.jackson.annotation.JsonProperty;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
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
public class VehicleRequest {

    @NotBlank(message = "Brand is required")
    @Size(max = 80, message = "Brand must not exceed 80 characters")
    private String brand;

    @NotBlank(message = "Model is required")
    @Size(max = 120, message = "Model must not exceed 120 characters")
    private String model;

    @NotNull(message = "Year is required")
    @Min(value = 2000, message = "Year must be valid")
    @Max(value = 2100, message = "Year must be valid")
    private Integer year;

    @NotBlank(message = "Plate number is required")
    @Size(max = 30, message = "Plate number must not exceed 30 characters")
    private String plateNumber;

    @Size(max = 60, message = "Color must not exceed 60 characters")
    private String color;

    @NotBlank(message = "Battery capacity is required")
    @Size(max = 40, message = "Battery capacity must not exceed 40 characters")
    private String batteryCapacity;

    @NotBlank(message = "Max power is required")
    @Size(max = 40, message = "Max power must not exceed 40 characters")
    private String maxPower;

    @Size(max = 120, message = "Nickname must not exceed 120 characters")
    private String nickname;

    @Size(max = 500, message = "Image URL must not exceed 500 characters")
    private String imageUrl;

    @JsonProperty("isDefault")
    @JsonAlias("default")
    private Boolean isDefault;

    @NotEmpty(message = "Select at least one connector type")
    private List<@NotBlank(message = "Connector type is required") String> connectorTypes;
}
