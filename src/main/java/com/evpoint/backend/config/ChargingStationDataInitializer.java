package com.evpoint.backend.config;

import com.evpoint.backend.entity.ChargingSpeed;
import com.evpoint.backend.entity.ChargingStation;
import com.evpoint.backend.entity.ChargingStationStatus;
import com.evpoint.backend.repository.ChargingStationRepository;
import java.util.List;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class ChargingStationDataInitializer {

    @Bean
    CommandLineRunner seedChargingStations(ChargingStationRepository chargingStationRepository) {
        return args -> {
            if (chargingStationRepository.count() > 0) {
                return;
            }

            chargingStationRepository.saveAll(List.of(
                    station("Volt Charge Keells Matara", "No. 163, Matara Road, Matara", "Matara", 5.9485, 80.5353, ChargingStationStatus.AVAILABLE, 4.7, 5291, 1.6, 6, 4, connectors("CCS2", "Type 2 / Mennekes"), amenities("Free Wifi", "Cafe", "Parking", "24/7 Open"), "Open 24 hours", ChargingSpeed.FAST, "https://images.unsplash.com/photo-1593941707882-a5bba14938c7?auto=format&fit=crop&w=1200&q=80", "Reliable city-center charging stop with retail access and steady charger uptime for daily EV drivers."),
                    station("Eliyakanda EV Point", "Eliyakanda Junction, Matara", "Matara", 5.9512, 80.5486, ChargingStationStatus.OCCUPIED, 4.4, 1860, 3.4, 4, 0, connectors("CCS2", "J1772"), amenities("Restroom", "Parking"), "6:00 AM - 11:00 PM", ChargingSpeed.FAST, "https://images.unsplash.com/photo-1617788138017-80ad40651399?auto=format&fit=crop&w=1200&q=80", "Convenient neighborhood station with balanced AC and DC coverage for short charging sessions."),
                    station("Beach Road Chargers", "Beach Road, Matara 81000", "Matara", 5.9464, 80.5492, ChargingStationStatus.MAINTENANCE, 4.1, 612, 2.0, 2, 1, connectors("Type 2 / Mennekes", "CCS2"), amenities("Cafe", "Parking"), "Maintenance schedule posted on site", ChargingSpeed.SLOW, "https://images.unsplash.com/photo-1509395176047-4a66953fd231?auto=format&fit=crop&w=1200&q=80", "Scenic coastal charging point with one bay temporarily under maintenance."),
                    station("Matara Fort EV Station", "Old Fort Access Road, Matara", "Matara", 5.9544, 80.5548, ChargingStationStatus.AVAILABLE, 4.6, 1412, 2.8, 5, 3, connectors("CCS2", "CHAdeMO"), amenities("Restroom", "Cafe", "Free Wifi"), "Open 24 hours", ChargingSpeed.FAST, "https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?auto=format&fit=crop&w=1200&q=80", "Fast-charge hub near Matara Fort with good connector variety and stable access."),
                    station("Polhena Fast Charge", "Polhena Beach Access, Matara", "Matara", 5.9314, 80.5224, ChargingStationStatus.CLOSED, 4.0, 488, 4.9, 3, 0, connectors("CCS2", "Type 2 / Mennekes"), amenities("Parking", "Air Pump"), "Temporarily closed", ChargingSpeed.FAST, "https://images.unsplash.com/photo-1511919884226-fd3cad34687c?auto=format&fit=crop&w=1200&q=80", "Site is currently unavailable while power hardware is being upgraded."),
                    station("Kamburugamuwa EV Hub", "A2 Highway, Kamburugamuwa", "Matara", 5.9159, 80.5007, ChargingStationStatus.AVAILABLE, 4.8, 2384, 7.8, 8, 6, connectors("CCS2", "CHAdeMO", "Type 2 / Mennekes"), amenities("Free Wifi", "Cafe", "Parking", "Restroom"), "Open 24 hours", ChargingSpeed.ULTRA_FAST, "https://images.unsplash.com/photo-1541443131876-44b03de101c5?auto=format&fit=crop&w=1200&q=80", "High-capacity charging hub for long-distance travel with roomy bays and quick turnaround."),
                    station("Dondra Green Charge", "Dondra Junction, Dondra", "Matara", 5.9184, 80.5889, ChargingStationStatus.OCCUPIED, 4.3, 954, 8.9, 4, 1, connectors("CCS1", "J1772"), amenities("Parking", "24/7 Open"), "Open 24 hours", ChargingSpeed.SLOW, "https://images.unsplash.com/photo-1517949908118-721e5b76c49f?auto=format&fit=crop&w=1200&q=80", "Simple, dependable overnight charging point with easy access from the southern coast road."),

                    station("Galle Fort EV Station", "Rampart Street, Galle Fort", "Galle", 6.0261, 80.2168, ChargingStationStatus.AVAILABLE, 4.7, 3126, 1.8, 5, 3, connectors("CCS2", "Type 2 / Mennekes"), amenities("Cafe", "Free Wifi", "Parking"), "Open 24 hours", ChargingSpeed.FAST, "https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=1200&q=80", "Popular central charging stop close to the Fort with good bay turnover and a polished site."),
                    station("Unawatuna Eco Charge", "Yaddehimulla Road, Unawatuna", "Galle", 6.0104, 80.2495, ChargingStationStatus.OCCUPIED, 4.5, 1725, 5.6, 4, 1, connectors("CCS2", "Tesla Plug"), amenities("Cafe", "Parking", "Restroom"), "7:00 AM - 11:00 PM", ChargingSpeed.FAST, "https://images.unsplash.com/photo-1489515217757-5fd1be406fef?auto=format&fit=crop&w=1200&q=80", "Beach-adjacent station with a comfortable stopover feel and good tourist convenience."),
                    station("Karapitiya EV Hub", "Teaching Hospital Road, Karapitiya", "Galle", 6.0604, 80.2170, ChargingStationStatus.MAINTENANCE, 4.2, 801, 4.3, 3, 1, connectors("CCS2", "J1772"), amenities("Restroom", "Parking"), "Open 24 hours", ChargingSpeed.FAST, "https://images.unsplash.com/photo-1493238792000-8113da705763?auto=format&fit=crop&w=1200&q=80", "Hospital-adjacent location serving local traffic while one charger bank is under servicing."),
                    station("Hikkaduwa Fast Charge", "Galle Road, Hikkaduwa", "Galle", 6.1395, 80.1013, ChargingStationStatus.AVAILABLE, 4.6, 2089, 18.2, 6, 4, connectors("CCS2", "CHAdeMO", "Type 2 / Mennekes"), amenities("Cafe", "Free Wifi", "Parking", "24/7 Open"), "Open 24 hours", ChargingSpeed.ULTRA_FAST, "https://images.unsplash.com/photo-1494976388531-d1058494cdd8?auto=format&fit=crop&w=1200&q=80", "High-speed coastal site built for intercity travel with broad connector support."),
                    station("Galle City Charging Point", "Wakwella Road, Galle", "Galle", 6.0387, 80.2203, ChargingStationStatus.CLOSED, 3.9, 427, 2.7, 2, 0, connectors("Type 2 / Mennekes"), amenities("Parking"), "Closed for inspection", ChargingSpeed.SLOW, "https://images.unsplash.com/photo-1519641471654-76ce0107ad1b?auto=format&fit=crop&w=1200&q=80", "Compact inner-city stop currently offline while the electrical cabinet is being inspected."),
                    station("Dadalla EV Station", "Colombo Road, Dadalla", "Galle", 6.0558, 80.2017, ChargingStationStatus.AVAILABLE, 4.4, 1138, 4.1, 4, 2, connectors("CCS1", "CCS2"), amenities("Air Pump", "Parking", "24/7 Open"), "Open 24 hours", ChargingSpeed.FAST, "https://images.unsplash.com/photo-1525609004556-c46c7d6cf023?auto=format&fit=crop&w=1200&q=80", "Northbound access point with enough fast bays to handle commuter and delivery traffic."),

                    station("Colombo City EV Hub", "Union Place, Colombo 02", "Colombo", 6.9147, 79.8612, ChargingStationStatus.AVAILABLE, 4.8, 4820, 1.4, 10, 7, connectors("CCS2", "CHAdeMO", "Tesla Plug"), amenities("Free Wifi", "Cafe", "Parking", "Restroom"), "Open 24 hours", ChargingSpeed.ULTRA_FAST, "https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?auto=format&fit=crop&w=1200&q=80", "Flagship Colombo charging site with premium bay layout and excellent fast-charge performance."),
                    station("One Galle Face EV Charging", "One Galle Face Mall, Colombo 01", "Colombo", 6.9271, 79.8448, ChargingStationStatus.OCCUPIED, 4.7, 3964, 2.2, 8, 2, connectors("CCS2", "Type 2 / Mennekes", "Tesla Plug"), amenities("Cafe", "Free Wifi", "Parking", "Restroom"), "10:00 AM - 11:00 PM", ChargingSpeed.FAST, "https://images.unsplash.com/photo-1489515217757-5fd1be406fef?auto=format&fit=crop&w=1200&q=80", "Mall-based destination charging with strong amenity access and high demand in peak hours."),
                    station("Borella Fast Charge", "Baseline Road, Borella", "Colombo", 6.9140, 79.8778, ChargingStationStatus.AVAILABLE, 4.5, 2219, 3.8, 6, 3, connectors("CCS2", "J1772"), amenities("Restroom", "Parking", "24/7 Open"), "Open 24 hours", ChargingSpeed.FAST, "https://images.unsplash.com/photo-1519641471654-76ce0107ad1b?auto=format&fit=crop&w=1200&q=80", "Busy urban fast-charge point with dependable uptime and late-night access."),
                    station("Nugegoda EV Station", "High Level Road, Nugegoda", "Colombo", 6.8727, 79.8862, ChargingStationStatus.MAINTENANCE, 4.1, 911, 7.6, 4, 1, connectors("CCS2", "Type 2 / Mennekes"), amenities("Cafe", "Parking"), "6:00 AM - 10:00 PM", ChargingSpeed.FAST, "https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=1200&q=80", "Well-located suburban site undergoing partial hardware maintenance during daytime hours."),
                    station("Battaramulla Green Charge", "Parliament Road, Battaramulla", "Colombo", 6.9022, 79.9192, ChargingStationStatus.AVAILABLE, 4.6, 1672, 8.3, 5, 4, connectors("CCS1", "CCS2", "J1772"), amenities("Free Wifi", "Parking", "Air Pump"), "Open 24 hours", ChargingSpeed.FAST, "https://images.unsplash.com/photo-1493238792000-8113da705763?auto=format&fit=crop&w=1200&q=80", "Modern government-district charging stop with generous bay spacing and easy access."),
                    station("Dehiwala Charging Point", "Galle Road, Dehiwala", "Colombo", 6.8511, 79.8653, ChargingStationStatus.CLOSED, 3.8, 538, 8.8, 3, 0, connectors("Type 2 / Mennekes", "J1772"), amenities("Parking"), "Temporarily closed", ChargingSpeed.SLOW, "https://images.unsplash.com/photo-1525609004556-c46c7d6cf023?auto=format&fit=crop&w=1200&q=80", "Compact roadside site presently offline while bay resurfacing and panel work are completed."),
                    station("Rajagiriya EV Hub", "Kotte Road, Rajagiriya", "Colombo", 6.9098, 79.8949, ChargingStationStatus.OCCUPIED, 4.4, 1457, 4.9, 5, 1, connectors("CCS2", "CHAdeMO"), amenities("Cafe", "Free Wifi", "Parking"), "Open 24 hours", ChargingSpeed.FAST, "https://images.unsplash.com/photo-1541443131876-44b03de101c5?auto=format&fit=crop&w=1200&q=80", "Convenient commuter-focused charging hub with a good reputation for fast sessions during off-peak hours.")
            ));
        };
    }

    private ChargingStation station(
            String name,
            String address,
            String city,
            double latitude,
            double longitude,
            ChargingStationStatus status,
            double rating,
            int reviewCount,
            double distanceKm,
            int chargerCount,
            int availableChargers,
            List<String> connectorTypes,
            List<String> amenities,
            String openingHours,
            ChargingSpeed chargingSpeed,
            String imageUrl,
            String description
    ) {
        return ChargingStation.builder()
                .name(name)
                .address(address)
                .city(city)
                .latitude(latitude)
                .longitude(longitude)
                .status(status)
                .rating(rating)
                .reviewCount(reviewCount)
                .distanceKm(distanceKm)
                .chargerCount(chargerCount)
                .availableChargers(availableChargers)
                .connectorTypes(connectorTypes)
                .amenities(amenities)
                .openingHours(openingHours)
                .chargingSpeed(chargingSpeed)
                .imageUrl(imageUrl)
                .description(description)
                .build();
    }

    private List<String> connectors(String... values) {
        return List.of(values);
    }

    private List<String> amenities(String... values) {
        return List.of(values);
    }
}
