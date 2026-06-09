function checkout(items) {
    console.log("Starting checkout with discounts and tax...");
    let total = items.reduce((sum, item) => sum + item.price, 0);
    // Apply 10% discount
    total = total * 0.9;
    // Apply 12% tax
    total = total * 1.12;
    // Fix rounding issue
    return Math.round(total * 100) / 100;
}
module.exports = checkout;
