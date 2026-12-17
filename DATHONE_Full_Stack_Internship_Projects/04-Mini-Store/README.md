# Forma | E-Commerce Demo Store

A responsive demo storefront using FakeStoreAPI, vanilla JavaScript, and localStorage.

## Features
- Product catalog loaded from FakeStoreAPI
- Search by product title and description
- Category filters
- Product cards with images, prices, ratings, and badges
- Slide-out cart drawer
- Add/remove items and increase/decrease quantities
- Persistent cart using localStorage
- Subtotal, estimated 8% tax, and shipping calculation
- Simulated checkout confirmation (no real payment)

## Run locally
Open `index.html` using VS Code Live Server. Internet access is required for FakeStoreAPI and product images.

## Demo business rules
- Shipping is $5.99 for subtotals below $75.
- Shipping is free at $75 or more.
- Estimated tax is 8%.
- Checkout is simulated. This project does not collect payment or create real orders.
