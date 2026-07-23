package com.sanjeev.ecommerce_API.service;

import com.sanjeev.ecommerce_API.dto.AddressRequestDto;
import com.sanjeev.ecommerce_API.dto.AddressResponseDto;
import java.util.List;

public interface AddressService {

    AddressResponseDto addAddress(AddressRequestDto requestDto, String userEmail);

    List<AddressResponseDto> getUserAddresses(String userEmail);

    AddressResponseDto updateAddress(Long addressId, AddressRequestDto requestDto, String userEmail);

    void deleteAddress(Long addressId, String userEmail);
}
