function checkout(items) {
    console.log("Starting checkout with discounts and tax...");
    console.log("Starting checkout with discounts...");
    let total = items.reduce((sum, item) => sum + item.price, 0);
    // Apply 10% discount
    total = total * 0.9;
    // Apply 5% tax
    total = total * 1.05;
    // Fix rounding issue
    return Math.round(total * 100) / 100;
}