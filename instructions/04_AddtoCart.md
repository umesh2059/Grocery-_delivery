When the user clicks Add to Cart:

Store the product's productId in the user's browser localStorage
Do not store the entire product object unless there is a strong reason to do so
If the same product is added multiple times, handle duplicates properly
Show an appropriate success/feedback message
Keep the cart data available after page refresh

Example localStorage structure:

localStorage.setItem("cart", JSON.stringify([
  "productId1",
  "productId2"
]));

If you think a better structure is required for quantity support, explain it before changing the structure.