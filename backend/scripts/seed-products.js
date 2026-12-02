import dotenv from "dotenv";
dotenv.config();

import mongoose from "mongoose";
import connectDB from "../src/db/index.js";
import Product from "../src/models/product.js";

const initialProducts = [
    {
        name: "Assam Breakfast",
        slug: "assam-breakfast",
        category: "Black",
        image: "https://images.unsplash.com/photo-1580606768809-ae4c046eb7e9?auto=format&fit=crop&w=900&q=85",
        description: "A bold, comforting cup for slow mornings.",
        price: 399,
        stock: 25,
        status: "active",
        isFeatured: true,
    },
    {
        name: "Darjeeling",
        slug: "darjeeling",
        category: "Black",
        image: "https://images.unsplash.com/photo-1644146309111-772b058dd3db?auto=format&fit=crop&w=900&q=85",
        description: "A delicate tea inspired by the Himalayan hills.",
        price: 499,
        stock: 20,
        status: "active",
        isFeatured: true,
    },
    {
        name: "Kashmiri Kahwa",
        slug: "kashmiri-kahwa",
        category: "Green",
        image: "https://images.unsplash.com/photo-1487099174927-da3cd6408862?auto=format&fit=crop&w=900&q=85",
        description: "A fragrant green tea for an unhurried ritual.",
        price: 449,
        stock: 18,
        status: "active",
        isFeatured: true,
    },
    {
        name: "Masala Chai",
        slug: "masala-chai",
        category: "Black",
        image: "https://images.unsplash.com/photo-1580606768809-ae4c046eb7e9?auto=format&fit=crop&w=900&q=85",
        description: "A warming everyday chai blend.",
        price: 349,
        stock: 30,
        status: "active",
        isFeatured: false,
    },
    {
        name: "Nilgiri",
        slug: "nilgiri",
        category: "Black",
        image: "https://images.unsplash.com/photo-1644146309111-772b058dd3db?auto=format&fit=crop&w=900&q=85",
        description: "A bright, smooth tea for any time of day.",
        price: 399,
        stock: 15,
        status: "active",
        isFeatured: false,
    },
    {
        name: "Chamomile & Tulsi",
        slug: "chamomile-tulsi",
        category: "Herbal",
        image: "https://images.unsplash.com/photo-1487099174927-da3cd6408862?auto=format&fit=crop&w=900&q=85",
        description: "A gentle herbal blend for evening moments.",
        price: 429,
        stock: 12,
        status: "active",
        isFeatured: false,
    },
    {
        name: "Hibiscus Rose",
        slug: "hibiscus-rose",
        category: "Herbal",
        image: "https://images.unsplash.com/photo-1580606768809-ae4c046eb7e9?auto=format&fit=crop&w=900&q=85",
        description: "Floral notes in a vivid caffeine-free infusion.",
        price: 429,
        stock: 10,
        status: "active",
        isFeatured: false,
    },
    {
        name: "Tea Lover’s Sampler",
        slug: "tea-lovers-sampler",
        category: "All teas",
        image: "https://images.unsplash.com/photo-1644146309111-772b058dd3db?auto=format&fit=crop&w=900&q=85",
        description: "A small discovery set for curious tea drinkers.",
        price: 699,
        stock: 8,
        status: "active",
        isFeatured: true,
    },
];

const seedProducts = async () => {
    try {
        await connectDB();

        const count = await Product.countDocuments();
        if (count > 0) {
            console.log(`Database already has ${count} products. Skipping seed.`);
            return;
        }

        console.log("Seeding initial products into MongoDB...");
        await Product.insertMany(initialProducts);
        console.log(`Successfully seeded ${initialProducts.length} products.`);
    } catch (error) {
        console.error("Failed to seed products:", error.message);
        process.exitCode = 1;
    } finally {
        await mongoose.disconnect().catch(() => {});
    }
};

seedProducts();

