package com.sanjeev.ecommerce_API.service.impl;

import com.sanjeev.ecommerce_API.dto.AddressRequestDto;
import com.sanjeev.ecommerce_API.dto.AddressResponseDto;
import com.sanjeev.ecommerce_API.entity.Address;
import com.sanjeev.ecommerce_API.entity.User;
import com.sanjeev.ecommerce_API.repository.AddressRepository;
import com.sanjeev.ecommerce_API.repository.UserRepository;
import com.sanjeev.ecommerce_API.service.AddressService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;
import java.util.stream.Collectors;

/**
 * Service implementation for managing user addresses.
 */
@Service
@RequiredArgsConstructor
public class AddressServiceImpl implements AddressService {

    private final AddressRepository addressRepository;
    private final UserRepository userRepository;

    @Override
    @Transactional
    public AddressResponseDto addAddress(AddressRequestDto requestDto, String userEmail) {
        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new RuntimeException("User not found with email: " + userEmail));

        Address address = Address.builder()
                .street(requestDto.getStreet())
                .city(requestDto.getCity())
                .state(requestDto.getState())
                .zipCode(requestDto.getZipCode())
                .country(requestDto.getCountry())
                .user(user)
                .build();

        Address savedAddress = addressRepository.save(address);
        return mapToResponseDto(savedAddress);
    }

    @Override
    @Transactional(readOnly = true)
    public List<AddressResponseDto> getUserAddresses(String userEmail) {
        return addressRepository.findByUserEmail(userEmail).stream()
                .map(this::mapToResponseDto)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional
    public AddressResponseDto updateAddress(Long addressId, AddressRequestDto requestDto, String userEmail) {
        // Enforce ownership check (IDOR protection)
        Address address = addressRepository.findByIdAndUserEmail(addressId, userEmail)
                .orElseThrow(() -> new RuntimeException("Address not found or access denied for ID: " + addressId));

        address.setStreet(requestDto.getStreet());
        address.setCity(requestDto.getCity());
        address.setState(requestDto.getState());
        address.setZipCode(requestDto.getZipCode());
        address.setCountry(requestDto.getCountry());

        Address updatedAddress = addressRepository.save(address);
        return mapToResponseDto(updatedAddress);
    }

    @Override
    @Transactional
    public void deleteAddress(Long addressId, String userEmail) {
        // Enforce ownership check (IDOR protection)
        Address address = addressRepository.findByIdAndUserEmail(addressId, userEmail)
                .orElseThrow(() -> new RuntimeException("Address not found or access denied for ID: " + addressId));

        addressRepository.delete(address);
    }

    private AddressResponseDto mapToResponseDto(Address address) {
        return AddressResponseDto.builder()
                .id(address.getId())
                .street(address.getStreet())
                .city(address.getCity())
                .state(address.getState())
                .zipCode(address.getZipCode())
                .country(address.getCountry())
                .build();
    }
}
