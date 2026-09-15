const checkout = require('./checkout');

const items = [{ name: 'apple', price: 10.00 }];
const total = checkout(items);

console.log(`Final Total: $${total}`);
if (total !== 9.45) {
    console.error(`FAILURE: Expected $9.45 but got $${total}`);
    process.exit(1);
}
console.log('SUCCESS: $10.00 -> 10% discount -> 5% tax -> $9.45.');
