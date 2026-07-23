package com.sanjeev.ecommerce_API.dto;

import lombok.*;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class AddressResponseDto {
    private Long id;
    private String street;
    private String city;
    private String state;
    private String zipCode;
    private String country;
}
