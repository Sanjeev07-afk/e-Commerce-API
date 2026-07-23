package com.sanjeev.ecommerce_API.service.impl;

import com.sanjeev.ecommerce_API.dto.CartItemRequestDto;
import com.sanjeev.ecommerce_API.dto.CartItemResponseDto;
import com.sanjeev.ecommerce_API.dto.CartResponseDto;
import com.sanjeev.ecommerce_API.entity.Cart;
import com.sanjeev.ecommerce_API.entity.CartItem;
import com.sanjeev.ecommerce_API.entity.Product;
import com.sanjeev.ecommerce_API.entity.User;
import com.sanjeev.ecommerce_API.repository.CartRepository;
import com.sanjeev.ecommerce_API.repository.ProductRepository;
import com.sanjeev.ecommerce_API.repository.UserRepository;
import com.sanjeev.ecommerce_API.service.CartService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.math.BigDecimal;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class CartServiceImpl implements CartService {

    private final CartRepository cartRepository;
    private final ProductRepository productRepository;
    private final UserRepository userRepository;

    @Override
    @Transactional
    public CartResponseDto addItemToCart(CartItemRequestDto requestDto, String userEmail) {
        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new RuntimeException("User not found with email: " + userEmail));

        // 1. Get or create Cart
        Cart cart = cartRepository.findByUserEmail(userEmail)
                .orElseGet(() -> cartRepository.save(Cart.builder().user(user).build()));

        Product product = productRepository.findById(requestDto.getProductId())
                .orElseThrow(() -> new RuntimeException("Product not found with ID: " + requestDto.getProductId()));

        // Check if quantity is available in inventory
        if (product.getQuantity() < requestDto.getQuantity()) {
            throw new RuntimeException("Insufficient stock for product. Available: " + product.getQuantity());
        }

        // 2. Check if item already exists in cart
        Optional<CartItem> existingItem = cart.getCartItems().stream()
                .filter(item -> item.getProduct().getId().equals(product.getId()))
                .findFirst();

        if (existingItem.isPresent()) {
            CartItem item = existingItem.get();
            int newQuantity = item.getQuantity() + requestDto.getQuantity();
            if (product.getQuantity() < newQuantity) {
                throw new RuntimeException("Insufficient stock to add more items. Max available: " + product.getQuantity());
            }
            item.setQuantity(newQuantity);
            item.setPrice(product.getPrice().multiply(BigDecimal.valueOf(newQuantity)));
        } else {
            CartItem newItem = CartItem.builder()
                    .cart(cart)
                    .product(product)
                    .quantity(requestDto.getQuantity())
                    .price(product.getPrice().multiply(BigDecimal.valueOf(requestDto.getQuantity())))
                    .build();
            cart.getCartItems().add(newItem);
        }

        // 3. Recalculate total price
        recalculateCartTotal(cart);

        Cart savedCart = cartRepository.save(cart);
        return mapToResponseDto(savedCart);
    }

    @Override
    @Transactional(readOnly = true)
    public CartResponseDto getCart(String userEmail) {
        Cart cart = cartRepository.findByUserEmail(userEmail)
                .orElseThrow(() -> new RuntimeException("Cart not found for user: " + userEmail));
        return mapToResponseDto(cart);
    }

    @Override
    @Transactional
    public CartResponseDto updateCartItemQuantity(Long productId, Integer quantity, String userEmail) {
        Cart cart = cartRepository.findByUserEmail(userEmail)
                .orElseThrow(() -> new RuntimeException("Cart not found for user: " + userEmail));

        CartItem item = cart.getCartItems().stream()
                .filter(ci -> ci.getProduct().getId().equals(productId))
                .findFirst()
                .orElseThrow(() -> new RuntimeException("Product not found in cart: " + productId));

        Product product = item.getProduct();
        if (product.getQuantity() < quantity) {
            throw new RuntimeException("Insufficient stock. Available: " + product.getQuantity());
        }

        item.setQuantity(quantity);
        item.setPrice(product.getPrice().multiply(BigDecimal.valueOf(quantity)));

        recalculateCartTotal(cart);
        Cart savedCart = cartRepository.save(cart);
        return mapToResponseDto(savedCart);
    }

    @Override
    @Transactional
    public CartResponseDto removeItemFromCart(Long productId, String userEmail) {
        Cart cart = cartRepository.findByUserEmail(userEmail)
                .orElseThrow(() -> new RuntimeException("Cart not found for user: " + userEmail));

        CartItem item = cart.getCartItems().stream()
                .filter(ci -> ci.getProduct().getId().equals(productId))
                .findFirst()
                .orElseThrow(() -> new RuntimeException("Product not found in cart: " + productId));

        cart.getCartItems().remove(item);

        recalculateCartTotal(cart);
        Cart savedCart = cartRepository.save(cart);
        return mapToResponseDto(savedCart);
    }

    @Override
    @Transactional
    public void clearCart(String userEmail) {
        Cart cart = cartRepository.findByUserEmail(userEmail)
                .orElseThrow(() -> new RuntimeException("Cart not found for user: " + userEmail));

        cart.getCartItems().clear();
        cart.setTotalPrice(BigDecimal.ZERO);
        cartRepository.save(cart);
    }

    private void recalculateCartTotal(Cart cart) {
        BigDecimal total = cart.getCartItems().stream()
                .map(CartItem::getPrice)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
        cart.setTotalPrice(total);
    }

    private CartResponseDto mapToResponseDto(Cart cart) {
        return CartResponseDto.builder()
                .id(cart.getId())
                .totalPrice(cart.getTotalPrice())
                .cartItems(cart.getCartItems().stream()
                        .map(item -> CartItemResponseDto.builder()
                                .id(item.getId())
                                .productId(item.getProduct().getId())
                                .productName(item.getProduct().getName())
                                .quantity(item.getQuantity())
                                .price(item.getPrice())
                                .build())
                        .collect(Collectors.toList()))
                .build();
    }
}
