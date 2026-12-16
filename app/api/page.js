"use client";

import { useState } from "react";
import "./api.css";

export default function Page() {
    const [search, setSearch] = useState("");
    const [images, setImages] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    async function handleSearch(e) {
        e.preventDefault();

        if (!search.trim()) return;

        setLoading(true);
        setError("");
        setImages([]);

        try {
            const params = new URLSearchParams({
                action: "query",
                generator: "search",
                gsrsearch: search.trim(),
                gsrnamespace: "6",
                gsrlimit: "30",
                prop: "imageinfo",
                iiprop: "url",
                iiurlwidth: "600",
                format: "json",
                origin: "*"
            });

            const response = await fetch(
               ` https://commons.wikimedia.org/w/api.php?${params}`
            );

            if (!response.ok) {
                throw new Error("Search failed");
            }

            const data = await response.json();

            const results = Object.values(
                data.query?.pages || {}
            )
                .sort((a, b) => a.index - b.index)
                .filter(page => {
                    const title = page.title.toLowerCase();

                    return !(
                        title.includes("statue") ||
                        title.includes("sculpture") ||
                        title.includes("wax figure")
                    );
                })
                .map(page => page.imageinfo?.[0]?.thumburl)
                .filter(Boolean);

            setImages(results.slice(0, 3));

            if (results.length === 0) {
                setError("No images found");
            }

        } catch {
            setError("Connection error. Try again.");
        } finally {
            setLoading(false);
        }
    }

    return (
        <div className="parent">

            {[0, 1, 2].map((item) => (
                <p className="item" key={item}>
                    {images[item] && (
                        <img
                            src={images[item]}
                            alt={search}
                        />
                    )}

                    {loading && item === 0 && "Searching..."}

                    {error && item === 0 && error}
                </p>
            ))}

            <form className="text" onSubmit={handleSearch}>

                <input
                    type="text"
                    placeholder="Search anything..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    onFocus={(e) => { 
                        setTimeout(() => {
                            e.target.scrollIntoView({
                                behavior: "smooth",
                                block: "center"
                            },300);
                        })
                    }}
                />

                <button type="submit" disabled={loading}>
                    Search
                </button>

            </form>
            
        </div>
    );
}