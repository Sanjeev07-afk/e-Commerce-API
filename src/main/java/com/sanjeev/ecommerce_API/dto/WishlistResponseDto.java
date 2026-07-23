package com.sanjeev.ecommerce_API.dto;

import lombok.*;
import java.math.BigDecimal;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class WishlistResponseDto {
    private Long id;
    private Long productId;
    private String productName;
    private BigDecimal productPrice;
}
