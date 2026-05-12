function checkout(items) {
    console.log("Starting checkout with discounts and tax...");
    let total = items.reduce((sum, item) => sum + item.price, 0);

    total = total * 0.9;

    total = total * 1.05;

    return Math.round(total * 100) / 100;
    console.log("Starting checkout with tax...");
    let total = items.reduce((sum, item) => sum + item.price, 0);

    total = total * 1.05;
    return total;

}
module.exports = checkout;
