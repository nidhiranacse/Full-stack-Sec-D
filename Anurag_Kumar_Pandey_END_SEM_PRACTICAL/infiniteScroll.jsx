import React, { useState, useEffect, useCallback, useRef } from "react";

function InfiniteProductList() {
  const [products, setProducts] = useState([]);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const [error, setError] = useState("");

  const loadingRef = useRef(false);
  const hasMoreRef = useRef(true);

  // Fetch products from paginated API
  const loadProducts = useCallback(async (pageNumber) => {
    if (loadingRef.current || !hasMoreRef.current) return;

    loadingRef.current = true;
    setLoading(true);
    setError("");

    try {
      const response = await fetch(
        `/api/products?page=${pageNumber}&limit=10`
      );

      if (!response.ok) {
        throw new Error("Failed to fetch products");
      }

      const data = await response.json();

      setProducts((prev) => [...prev, ...data.items]);
      setPage(pageNumber);

      hasMoreRef.current = data.hasMore;
      setHasMore(data.hasMore);

    } catch (err) {
      setError(err.message);
    } finally {
      loadingRef.current = false;
      setLoading(false);
    }
  }, []);

  // Load first page
  useEffect(() => {
    loadProducts(1);
  }, [loadProducts]);

  // IntersectionObserver
  const observerRef = useRef(null);

  const lastElementRef = useCallback((node) => {
    if (loading || error || !hasMore) return;

    if (observerRef.current) {
      observerRef.current.disconnect();
    }

    observerRef.current = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          loadProducts(page + 1);
        }
      },
      {
        threshold: 0.1,
        rootMargin: "100px",
      }
    );

    if (node) {
      observerRef.current.observe(node);
    }
  }, [loading, error, hasMore, page, loadProducts]);

  return (
    <div>
      <h2>Product List</h2>

      {products.map((product, index) => (
        <div
          key={product.id}
          ref={
            index === products.length - 1
              ? lastElementRef
              : null
          }
          style={{
            padding: "15px",
            border: "1px solid gray",
            margin: "10px"
          }}
        >
          <h3>{product.name}</h3>
          <p>Price: ₹{product.price}</p>
        </div>
      ))}

      {loading && <p>Loading products...</p>}

      {error && (
        <div>
          <p>{error}</p>
          <button onClick={() => loadProducts(page + 1)}>
            Retry
          </button>
        </div>
      )}

      {!hasMore && (
        <p>No more products available.</p>
      )}
    </div>
  );
}

export default InfiniteProductList;
