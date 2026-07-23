package com.sanjeev.ecommerce_API.dto;

import lombok.*;
import java.math.BigDecimal;
import java.util.List;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CartResponseDto {
    private Long id;
    private List<CartItemResponseDto> cartItems;
    private BigDecimal totalPrice;
}
