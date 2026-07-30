function checkout(items) {
    let total = items.reduce((sum, item) => sum + item.price, 0);
    total = total * 0.9;
    total = total * 1.05;
    return Math.round(total * 100) / 100;
}
module.exports = checkout;